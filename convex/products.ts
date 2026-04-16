import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {
    categorySlug: v.optional(v.string()),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let products;
    if (args.categorySlug && args.categorySlug !== "all") {
      products = await ctx.db
        .query("products")
        .withIndex("by_category_slug", (q) => q.eq("categorySlug", args.categorySlug!))
        .collect();
    } else {
      products = await ctx.db.query("products").collect();
    }
    if (args.search) {
      const s = args.search.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s) ||
          p.tags.some((t) => t.toLowerCase().includes(s))
      );
    }
    return products;
  },
});

export const getFeatured = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("products")
      .withIndex("by_featured", (q) => q.eq("featured", true))
      .take(6);
  },
});

export const getById = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.productId);
  },
});

export const trackView = mutation({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const { getAuthUserId } = await import("@convex-dev/auth/server");
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const product = await ctx.db.get(args.productId);
    if (!product) return null;
    await ctx.db.insert("userBehavior", {
      userId,
      productId: args.productId,
      categorySlug: product.categorySlug,
      action: "view",
      score: 1,
    });
    return null;
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("products").collect();
    if (existing.length > 0) return null;
    const categories = await ctx.db.query("categories").collect();
    const catMap: Record<string, string> = {};
    for (const c of categories) {
      catMap[c.slug] = c._id;
    }
    const products = [
      { name: "MacBook Pro 16\"", description: "Apple M3 Pro chip, 18GB RAM, 512GB SSD. The ultimate pro laptop for professionals.", price: 2499, originalPrice: 2799, categorySlug: "electronics", images: ["💻"], stock: 15, rating: 4.8, reviewCount: 234, tags: ["laptop", "apple", "pro"], featured: true, brand: "Apple" },
      { name: "Sony WH-1000XM5", description: "Industry-leading noise canceling headphones with 30hr battery life.", price: 349, originalPrice: 399, categorySlug: "electronics", images: ["🎧"], stock: 42, rating: 4.7, reviewCount: 1820, tags: ["headphones", "sony", "wireless"], featured: true, brand: "Sony" },
      { name: "Samsung 4K OLED TV 55\"", description: "Stunning 4K OLED display with HDR10+ and smart features.", price: 1299, originalPrice: 1599, categorySlug: "electronics", images: ["📺"], stock: 8, rating: 4.6, reviewCount: 567, tags: ["tv", "samsung", "4k", "oled"], featured: false, brand: "Samsung" },
      { name: "iPhone 15 Pro", description: "Titanium design, A17 Pro chip, 48MP camera system.", price: 999, originalPrice: 1099, categorySlug: "electronics", images: ["📱"], stock: 30, rating: 4.9, reviewCount: 3421, tags: ["phone", "apple", "iphone"], featured: true, brand: "Apple" },
      { name: "iPad Air M2", description: "Supercharged by M2 chip, 10.9-inch Liquid Retina display.", price: 599, originalPrice: 649, categorySlug: "electronics", images: ["📱"], stock: 20, rating: 4.7, reviewCount: 892, tags: ["tablet", "apple", "ipad"], featured: false, brand: "Apple" },
      { name: "Classic Denim Jacket", description: "Timeless denim jacket with a modern slim fit. Perfect for all seasons.", price: 89, originalPrice: 120, categorySlug: "clothing", images: ["🧥"], stock: 60, rating: 4.4, reviewCount: 312, tags: ["jacket", "denim", "casual"], featured: true, brand: "Levis" },
      { name: "Premium Cotton T-Shirt", description: "100% organic cotton, ultra-soft and breathable. Available in 12 colors.", price: 29, originalPrice: 39, categorySlug: "clothing", images: ["👕"], stock: 200, rating: 4.5, reviewCount: 1240, tags: ["tshirt", "cotton", "casual"], featured: false, brand: "Basics" },
      { name: "Running Sneakers Pro", description: "Lightweight, responsive cushioning for serious runners.", price: 129, originalPrice: 159, categorySlug: "clothing", images: ["👟"], stock: 45, rating: 4.6, reviewCount: 678, tags: ["shoes", "running", "sports"], featured: true, brand: "Nike" },
      { name: "Clean Code", description: "A handbook of agile software craftsmanship by Robert C. Martin.", price: 35, originalPrice: 45, categorySlug: "books", images: ["📗"], stock: 100, rating: 4.8, reviewCount: 5670, tags: ["programming", "software", "coding"], featured: true, brand: "Prentice Hall" },
      { name: "The Pragmatic Programmer", description: "Your journey to mastery. 20th Anniversary Edition.", price: 40, originalPrice: 50, categorySlug: "books", images: ["📘"], stock: 80, rating: 4.9, reviewCount: 4320, tags: ["programming", "career", "software"], featured: false, brand: "Addison-Wesley" },
      { name: "Atomic Habits", description: "An easy and proven way to build good habits and break bad ones.", price: 18, originalPrice: 25, categorySlug: "books", images: ["📙"], stock: 150, rating: 4.9, reviewCount: 12000, tags: ["self-help", "habits", "productivity"], featured: true, brand: "Avery" },
      { name: "Smart Air Purifier", description: "HEPA filter, auto mode, covers 500 sq ft. App controlled.", price: 199, originalPrice: 249, categorySlug: "home", images: ["🌬️"], stock: 25, rating: 4.5, reviewCount: 432, tags: ["air", "smart", "health"], featured: false, brand: "Dyson" },
      { name: "Ergonomic Office Chair", description: "Lumbar support, adjustable armrests, breathable mesh back.", price: 349, originalPrice: 449, categorySlug: "home", images: ["🪑"], stock: 18, rating: 4.7, reviewCount: 876, tags: ["chair", "office", "ergonomic"], featured: true, brand: "Herman Miller" },
      { name: "Indoor Plant Set 5pcs", description: "Low-maintenance indoor plants perfect for home or office.", price: 45, originalPrice: 60, categorySlug: "home", images: ["🌿"], stock: 70, rating: 4.6, reviewCount: 234, tags: ["plants", "indoor", "decor"], featured: false, brand: "GreenLife" },
      { name: "Yoga Mat Premium", description: "6mm thick, non-slip, eco-friendly TPE material.", price: 55, originalPrice: 75, categorySlug: "sports", images: ["🧘"], stock: 90, rating: 4.7, reviewCount: 1230, tags: ["yoga", "fitness", "mat"], featured: false, brand: "Manduka" },
      { name: "Adjustable Dumbbells Set", description: "5-52.5 lbs per dumbbell, replaces 15 sets of weights.", price: 299, originalPrice: 399, categorySlug: "sports", images: ["🏋️"], stock: 22, rating: 4.8, reviewCount: 2340, tags: ["weights", "gym", "fitness"], featured: true, brand: "Bowflex" },
      { name: "Vitamin C Serum", description: "20% Vitamin C, hyaluronic acid, brightening and anti-aging.", price: 38, originalPrice: 55, categorySlug: "beauty", images: ["✨"], stock: 120, rating: 4.6, reviewCount: 3210, tags: ["skincare", "serum", "vitamin-c"], featured: true, brand: "TruSkin" },
      { name: "Professional Hair Dryer", description: "2400W ionic technology, reduces frizz, 3 heat settings.", price: 89, originalPrice: 120, categorySlug: "beauty", images: ["💇"], stock: 55, rating: 4.5, reviewCount: 876, tags: ["hair", "dryer", "professional"], featured: false, brand: "Dyson" },
    ];
    for (const p of products) {
      const { categorySlug, ...rest } = p;
      await ctx.db.insert("products", {
        ...rest,
        categorySlug,
        categoryId: catMap[categorySlug] as any,
        images: [p.images[0]],
      });
    }
    return null;
  },
});
