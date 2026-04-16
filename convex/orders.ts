import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getMyOrders = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const placeOrder = mutation({
  args: {
    shippingAddress: v.string(),
    paymentMethod: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const cartItems = await ctx.db
      .query("cartItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (cartItems.length === 0) throw new Error("Cart is empty");

    const orderItems = [];
    let total = 0;

    for (const item of cartItems) {
      const product = await ctx.db.get(item.productId);
      if (!product) continue;
      const lineTotal = product.price * item.quantity;
      total += lineTotal;
      orderItems.push({
        productId: item.productId,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images[0] ?? "",
      });
      await ctx.db.insert("userBehavior", {
        userId,
        productId: item.productId,
        categorySlug: product.categorySlug,
        action: "purchase",
        score: 5,
      });
    }

    const orderId = await ctx.db.insert("orders", {
      userId,
      items: orderItems,
      total,
      status: "confirmed",
      shippingAddress: args.shippingAddress,
      paymentMethod: args.paymentMethod,
    });

    // Clear cart
    for (const item of cartItems) {
      await ctx.db.delete(item._id);
    }

    // Update user profile stats
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (profile) {
      await ctx.db.patch(profile._id, {
        totalOrders: (profile.totalOrders ?? 0) + 1,
        totalSpent: (profile.totalSpent ?? 0) + total,
      });
    }

    return orderId;
  },
});
