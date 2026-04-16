import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster, toast } from "sonner";
import { useState, useEffect } from "react";
import { ProductGrid } from "./components/ProductGrid";
import { ProductDetail } from "./components/ProductDetail";
import { CartDrawer } from "./components/CartDrawer";
import { OrdersPage } from "./components/OrdersPage";
import { WishlistPage } from "./components/WishlistPage";
import { Id } from "../convex/_generated/dataModel";

export type Page =
  | { name: "home" }
  | { name: "product"; productId: Id<"products"> }
  | { name: "orders" }
  | { name: "wishlist" };

export default function App() {
  const [page, setPage] = useState<Page>({ name: "home" });
  const [cartOpen, setCartOpen] = useState(false);
  const cartItems = useQuery(api.cart.getCart) ?? [];
  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Toaster position="top-right" />
      <Authenticated>
        <SeedData />
        <nav className="sticky top-0 z-40 bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <button
              onClick={() => setPage({ name: "home" })}
              className="text-2xl font-bold text-indigo-600 tracking-tight"
            >
              🛍️ ShopAI
            </button>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setPage({ name: "wishlist" })}
                className="text-gray-600 hover:text-indigo-600 font-medium text-sm"
              >
                ❤️ Wishlist
              </button>
              <button
                onClick={() => setPage({ name: "orders" })}
                className="text-gray-600 hover:text-indigo-600 font-medium text-sm"
              >
                📦 Orders
              </button>
              <button
                onClick={() => setCartOpen(true)}
                className="relative bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-indigo-700 transition"
              >
                🛒 Cart
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
              <SignOutButton />
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 py-8">
          {page.name === "home" && <ProductGrid setPage={setPage} />}
          {page.name === "product" && (
            <ProductDetail productId={page.productId} setPage={setPage} />
          )}
          {page.name === "orders" && <OrdersPage />}
          {page.name === "wishlist" && <WishlistPage setPage={setPage} />}
        </main>

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      </Authenticated>

      <Unauthenticated>
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
          <div className="mb-8 text-center">
            <div className="text-6xl mb-4">🛍️</div>
            <h1 className="text-4xl font-bold text-indigo-700 mb-2">ShopAI</h1>
            <p className="text-gray-500 text-lg">Smart shopping with personalized recommendations</p>
          </div>
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>
    </div>
  );
}

function SeedData() {
  const seedCategories = useMutation(api.categories.seed);
  const seedProducts = useMutation(api.products.seed);
  const ensureProfile = useMutation(api.userProfiles.ensureProfile);

  useEffect(() => {
    seedCategories().then(() => seedProducts());
    ensureProfile();
  }, []);

  return null;
}
