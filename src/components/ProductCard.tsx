import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Page } from "../App";
import { Id } from "../../convex/_generated/dataModel";

type Product = {
  _id: Id<"products">;
  name: string;
  price: number;
  originalPrice?: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  stock: number;
  brand?: string;
  categorySlug: string;
};

export function ProductCard({
  product,
  setPage,
  compact = false,
}: {
  product: Product;
  setPage: (p: Page) => void;
  compact?: boolean;
}) {
  const addToCart = useMutation(api.cart.addToCart);
  const toggleWishlist = useMutation(api.wishlist.toggle);
  const isWishlisted = useQuery(api.wishlist.isWishlisted, { productId: product._id });
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await addToCart({ productId: product._id, quantity: 1 });
      toast.success("Added to cart!");
    } catch {
      toast.error("Please sign in to add to cart");
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const added = await toggleWishlist({ productId: product._id });
      toast.success(added ? "Added to wishlist!" : "Removed from wishlist");
    } catch {
      toast.error("Please sign in");
    }
  };

  if (compact) {
    return (
      <div
        onClick={() => setPage({ name: "product", productId: product._id })}
        className="bg-white rounded-xl border hover:shadow-md transition cursor-pointer p-3 text-center"
      >
        <div className="text-4xl mb-2">{product.images[0]}</div>
        <p className="text-xs font-medium text-gray-700 truncate">{product.name}</p>
        <p className="text-sm font-bold text-indigo-600">${product.price}</p>
      </div>
    );
  }

  return (
    <div
      onClick={() => setPage({ name: "product", productId: product._id })}
      className="bg-white rounded-2xl border hover:shadow-lg transition cursor-pointer group overflow-hidden"
    >
      <div className="relative bg-gray-50 h-48 flex items-center justify-center text-6xl">
        {product.images[0]}
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{discount}%
          </span>
        )}
        <button
          onClick={handleWishlist}
          className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center hover:scale-110 transition"
        >
          {isWishlisted ? "❤️" : "🤍"}
        </button>
      </div>
      <div className="p-4">
        {product.brand && (
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{product.brand}</p>
        )}
        <h3 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">{product.name}</h3>
        <div className="flex items-center gap-1 mb-2">
          <span className="text-yellow-400 text-xs">★</span>
          <span className="text-xs text-gray-500">
            {product.rating?.toFixed(1)} ({product.reviewCount?.toLocaleString()})
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="font-bold text-gray-900">${product.price}</span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through ml-1">${product.originalPrice}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            className="bg-indigo-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition"
          >
            + Cart
          </button>
        </div>
        {product.stock < 10 && (
          <p className="text-xs text-orange-500 mt-1">Only {product.stock} left!</p>
        )}
      </div>
    </div>
  );
}
