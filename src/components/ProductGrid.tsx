import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { ProductCard } from "./ProductCard";
import { Page } from "../App";
import { Id } from "../../convex/_generated/dataModel";

export function ProductGrid({ setPage }: { setPage: (p: Page) => void }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const categories = useQuery(api.categories.list) ?? [];
  const products = useQuery(api.products.list, {
    categorySlug: selectedCategory === "all" ? undefined : selectedCategory,
    search: search || undefined,
  }) ?? [];
  const recommendations = useQuery(api.recommendations.getRecommendations) ?? [];

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 mb-8 text-white">
        <h2 className="text-3xl font-bold mb-2">Welcome to ShopAI</h2>
        <p className="text-indigo-100 mb-4">Discover products tailored just for you</p>
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-gray-800 pr-10 focus:outline-none focus:ring-2 focus:ring-white"
          />
          <span className="absolute right-3 top-3 text-gray-400">🔍</span>
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && !search && selectedCategory === "all" && (
        <section className="mb-10">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            ✨ <span>Recommended for You</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {recommendations.map((p) => (
              <ProductCard key={p._id} product={p} setPage={setPage} compact />
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
            selectedCategory === "all"
              ? "bg-indigo-600 text-white"
              : "bg-white text-gray-600 border hover:border-indigo-300"
          }`}
        >
          All Products
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => setSelectedCategory(cat.slug)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
              selectedCategory === cat.slug
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-600 border hover:border-indigo-300"
            }`}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      {/* Products */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} setPage={setPage} />
        ))}
        {products.length === 0 && (
          <div className="col-span-4 text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg">No products found</p>
          </div>
        )}
      </div>
    </div>
  );
}
