import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getForProduct = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_product", (q) => q.eq("productId", args.productId))
      .order("desc")
      .collect();
    return await Promise.all(
      reviews.map(async (r) => {
        const user = await ctx.db.get(r.userId);
        return { ...r, userName: user?.name ?? user?.email ?? "Anonymous" };
      })
    );
  },
});

export const addReview = mutation({
  args: {
    productId: v.id("products"),
    rating: v.number(),
    title: v.string(),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("reviews")
      .withIndex("by_product_and_user", (q) =>
        q.eq("productId", args.productId).eq("userId", userId)
      )
      .unique();
    if (existing) throw new Error("Already reviewed this product");

    await ctx.db.insert("reviews", {
      productId: args.productId,
      userId,
      rating: args.rating,
      title: args.title,
      body: args.body,
      helpful: 0,
    });

    // Recalculate product rating
    const allReviews = await ctx.db
      .query("reviews")
      .withIndex("by_product", (q) => q.eq("productId", args.productId))
      .collect();
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await ctx.db.patch(args.productId, {
      rating: Math.round(avg * 10) / 10,
      reviewCount: allReviews.length,
    });

    await ctx.db.insert("userBehavior", {
      userId,
      productId: args.productId,
      categorySlug: (await ctx.db.get(args.productId))?.categorySlug ?? "",
      action: "review",
      score: 4,
    });
    return null;
  },
});
