import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getRecommendations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      // Return featured products for guests
      return await ctx.db
        .query("products")
        .withIndex("by_featured", (q) => q.eq("featured", true))
        .take(6);
    }

    // Get user behavior
    const behaviors = await ctx.db
      .query("userBehavior")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (behaviors.length === 0) {
      return await ctx.db
        .query("products")
        .withIndex("by_featured", (q) => q.eq("featured", true))
        .take(6);
    }

    // Score categories by user interest
    const catScores: Record<string, number> = {};
    const viewedProductIds = new Set<string>();
    for (const b of behaviors) {
      catScores[b.categorySlug] = (catScores[b.categorySlug] ?? 0) + b.score;
      viewedProductIds.add(b.productId);
    }

    // Sort categories by score
    const topCats = Object.entries(catScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([slug]) => slug);

    // Get products from top categories, excluding already interacted
    const recommended = [];
    for (const slug of topCats) {
      const prods = await ctx.db
        .query("products")
        .withIndex("by_category_slug", (q) => q.eq("categorySlug", slug))
        .collect();
      for (const p of prods) {
        if (!viewedProductIds.has(p._id)) {
          recommended.push(p);
        }
      }
    }

    // Fill with featured if not enough
    if (recommended.length < 6) {
      const featured = await ctx.db
        .query("products")
        .withIndex("by_featured", (q) => q.eq("featured", true))
        .collect();
      for (const p of featured) {
        if (!recommended.find((r) => r._id === p._id)) {
          recommended.push(p);
        }
      }
    }

    return recommended.slice(0, 6);
  },
});

export const getSimilar = query({
  args: { productId: v.id("products"), categorySlug: v.string() },
  handler: async (ctx, args) => {
    const products = await ctx.db
      .query("products")
      .withIndex("by_category_slug", (q) => q.eq("categorySlug", args.categorySlug))
      .collect();
    return products.filter((p) => p._id !== args.productId).slice(0, 4);
  },
});
