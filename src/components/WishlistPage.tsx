import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Page } from "../App";

export function WishlistPage({ setPage }: { setPage: (p: Page) => void }) {
  const wishlist = useQuery(api.wishlist.getWishlist) ?? [];
  const toggleWishlist = useMutation(api.wishlist.toggle);
  const addToCart = useMutation(api.cart.addToCart);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">❤️ My Wishlist</h2>
      {wishlist.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">❤️</div>
          <p className="text-lg">Your wishlist is empty</p>
          <p className="text-sm mt-1">Save items you love for later</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map((item) => {
            const p = item.product;
            if (!p) return null;
            const discount = p.originalPrice
              ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
              : 0;
            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl border hover:shadow-lg transition overflow-hidden"
              >
                <div
                  className="bg-gray-50 h-40 flex items-center justify-center text-6xl cursor-pointer"
                  onClick={() => setPage({ name: "product", productId: p._id })}
                >
                  {p.images[0]}
                </div>
                <div className="p-4">
                  <p className="font-semibold text-sm text-gray-800 mb-1 line-clamp-2">{p.name}</p>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-bold text-gray-900">${p.price}</span>
                    {p.originalPrice && (
                      <span className="text-xs text-gray-400 line-through">${p.originalPrice}</span>
                    )}
                    {discount > 0 && (
                      <span className="text-xs text-red-500 font-bold">-{discount}%</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        await addToCart({ productId: p._id, quantity: 1 });
                        toast.success("Added to cart!");
                      }}
                      className="flex-1 bg-indigo-600 text-white text-xs py-2 rounded-lg hover:bg-indigo-700 transition"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={async () => {
                        await toggleWishlist({ productId: p._id });
                        toast.success("Removed from wishlist");
                      }}
                      className="px-3 py-2 border rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition"
                    >
                      ×
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
