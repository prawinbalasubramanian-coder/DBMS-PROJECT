import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Page } from "../App";
import { Id } from "../../convex/_generated/dataModel";
import { ProductCard } from "./ProductCard";

export function ProductDetail({
  productId,
  setPage,
}: {
  productId: Id<"products">;
  setPage: (p: Page) => void;
}) {
  const product = useQuery(api.products.getById, { productId });
  const reviews = useQuery(api.reviews.getForProduct, { productId }) ?? [];
  const similar = useQuery(
    api.recommendations.getSimilar,
    product ? { productId, categorySlug: product.categorySlug } : "skip"
  ) ?? [];
  const addToCart = useMutation(api.cart.addToCart);
  const toggleWishlist = useMutation(api.wishlist.toggle);
  const isWishlisted = useQuery(api.wishlist.isWishlisted, { productId });
  const trackView = useMutation(api.products.trackView);
  const addReview = useMutation(api.reviews.addReview);

  const [qty, setQty] = useState(1);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");

  useEffect(() => {
    trackView({ productId });
  }, [productId]);

  if (!product) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = async () => {
    try {
      await addToCart({ productId, quantity: qty });
      toast.success(`${qty} item(s) added to cart!`);
    } catch {
      toast.error("Failed to add to cart");
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addReview({ productId, rating: reviewRating, title: reviewTitle, body: reviewBody });
      toast.success("Review submitted!");
      setShowReviewForm(false);
      setReviewTitle("");
      setReviewBody("");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to submit review");
    }
  };

  return (
    <div>
      <button
        onClick={() => setPage({ name: "home" })}
        className="mb-6 text-indigo-600 hover:underline flex items-center gap-1 text-sm"
      >
        ← Back to products
      </button>

      <div className="bg-white rounded-2xl shadow-sm border p-6 mb-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Image */}
          <div className="bg-gray-50 rounded-xl flex items-center justify-center h-72 text-8xl">
            {product.images[0]}
          </div>

          {/* Info */}
          <div>
            {product.brand && (
              <p className="text-sm text-gray-400 uppercase tracking-wide mb-1">{product.brand}</p>
            )}
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>

            <div className="flex items-center gap-2 mb-4">
              <div className="flex text-yellow-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <span key={s} className={s <= Math.round(product.rating ?? 0) ? "" : "opacity-30"}>★</span>
                ))}
              </div>
              <span className="text-sm text-gray-500">
                {product.rating?.toFixed(1)} · {product.reviewCount?.toLocaleString()} reviews
              </span>
            </div>

            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-bold text-gray-900">${product.price}</span>
              {product.originalPrice && (
                <>
                  <span className="text-lg text-gray-400 line-through">${product.originalPrice}</span>
                  <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-0.5 rounded-full">
                    -{discount}%
                  </span>
                </>
              )}
            </div>

            <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center border rounded-lg overflow-hidden">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3 py-2 hover:bg-gray-100 font-bold"
                >
                  −
                </button>
                <span className="px-4 py-2 font-medium">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="px-3 py-2 hover:bg-gray-100 font-bold"
                >
                  +
                </button>
              </div>
              <span className="text-sm text-gray-400">{product.stock} in stock</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                🛒 Add to Cart
              </button>
              <button
                onClick={async () => {
                  const added = await toggleWishlist({ productId });
                  toast.success(added ? "Added to wishlist!" : "Removed from wishlist");
                }}
                className="px-4 py-3 border rounded-xl hover:bg-gray-50 transition text-xl"
              >
                {isWishlisted ? "❤️" : "🤍"}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="bg-indigo-50 text-indigo-600 text-xs px-2 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="bg-white rounded-2xl shadow-sm border p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Customer Reviews</h2>
          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
          >
            Write a Review
          </button>
        </div>

        {showReviewForm && (
          <form onSubmit={handleSubmitReview} className="bg-indigo-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold mb-3">Your Review</h3>
            <div className="flex gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setReviewRating(s)}
                  className={`text-2xl ${s <= reviewRating ? "text-yellow-400" : "text-gray-300"}`}
                >
                  ★
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Review title"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              required
              className="w-full border rounded-lg px-3 py-2 mb-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <textarea
              placeholder="Share your experience..."
              value={reviewBody}
              onChange={(e) => setReviewBody(e.target.value)}
              required
              rows={3}
              className="w-full border rounded-lg px-3 py-2 mb-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
              >
                Submit
              </button>
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="border px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No reviews yet. Be the first!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="border-b pb-4 last:border-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-gray-800">{r.userName}</span>
                  <div className="flex text-yellow-400 text-sm">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span key={s} className={s <= r.rating ? "" : "opacity-30"}>★</span>
                    ))}
                  </div>
                </div>
                <p className="font-semibold text-sm text-gray-700 mb-1">{r.title}</p>
                <p className="text-sm text-gray-500">{r.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Similar Products */}
      {similar.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Similar Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {similar.map((p) => (
              <ProductCard key={p._id} product={p} setPage={setPage} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
