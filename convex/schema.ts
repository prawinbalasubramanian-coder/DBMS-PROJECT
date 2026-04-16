import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  userProfiles: defineTable({
    userId: v.id("users"),
    name: v.string(),
    avatar: v.optional(v.string()),
    preferences: v.optional(v.array(v.string())),
    totalOrders: v.optional(v.number()),
    totalSpent: v.optional(v.number()),
  }).index("by_user", ["userId"]),

  categories: defineTable({
    name: v.string(),
    slug: v.string(),
    icon: v.string(),
    description: v.optional(v.string()),
  }).index("by_slug", ["slug"]),

  products: defineTable({
    name: v.string(),
    description: v.string(),
    price: v.number(),
    originalPrice: v.optional(v.number()),
    categoryId: v.id("categories"),
    categorySlug: v.string(),
    images: v.array(v.string()),
    stock: v.number(),
    rating: v.optional(v.number()),
    reviewCount: v.optional(v.number()),
    tags: v.array(v.string()),
    featured: v.optional(v.boolean()),
    brand: v.optional(v.string()),
  })
    .index("by_category", ["categoryId"])
    .index("by_category_slug", ["categorySlug"])
    .index("by_featured", ["featured"]),

  reviews: defineTable({
    productId: v.id("products"),
    userId: v.id("users"),
    rating: v.number(),
    title: v.string(),
    body: v.string(),
    helpful: v.optional(v.number()),
  })
    .index("by_product", ["productId"])
    .index("by_user", ["userId"])
    .index("by_product_and_user", ["productId", "userId"]),

  cartItems: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
    quantity: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_product", ["userId", "productId"]),

  orders: defineTable({
    userId: v.id("users"),
    items: v.array(
      v.object({
        productId: v.id("products"),
        name: v.string(),
        price: v.number(),
        quantity: v.number(),
        image: v.string(),
      })
    ),
    total: v.number(),
    status: v.string(),
    shippingAddress: v.optional(v.string()),
    paymentMethod: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  userBehavior: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
    categorySlug: v.string(),
    action: v.string(),
    score: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_product", ["userId", "productId"])
    .index("by_user_and_category", ["userId", "categorySlug"]),

  wishlist: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_product", ["userId", "productId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
