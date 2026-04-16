import { mutation, query } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("categories").collect();
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("categories").collect();
    if (existing.length > 0) return null;
    const cats = [
      { name: "Electronics", slug: "electronics", icon: "💻", description: "Gadgets & devices" },
      { name: "Clothing", slug: "clothing", icon: "👕", description: "Fashion & apparel" },
      { name: "Books", slug: "books", icon: "📚", description: "Knowledge & stories" },
      { name: "Home & Garden", slug: "home", icon: "🏡", description: "Home essentials" },
      { name: "Sports", slug: "sports", icon: "⚽", description: "Sports & fitness" },
      { name: "Beauty", slug: "beauty", icon: "💄", description: "Beauty & personal care" },
    ];
    for (const cat of cats) {
      await ctx.db.insert("categories", cat);
    }
    return null;
  },
});
