import {
  mysqlTable, bigint, varchar, text, int, decimal, boolean,
  timestamp, json, mysqlEnum, index, primaryKey,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// Helper: auto-increment primary key (BIGINT UNSIGNED)
const id  = { id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey() };
const fk  = (col: string) => bigint(col, { mode: "number", unsigned: true }).notNull();
const fkN = (col: string) => bigint(col, { mode: "number", unsigned: true });

// ── Users ─────────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  ...id,
  name:      varchar("name", { length: 255 }).notNull(),
  email:     varchar("email", { length: 255 }).notNull().unique(),
  password:  text("password").notNull(),
  phone:     varchar("phone", { length: 20 }),
  role:      mysqlEnum("role", ["customer", "retailer", "admin"]).default("customer").notNull(),
  avatar:    text("avatar"),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => ({ emailIdx: index("users_email_idx").on(t.email) }));

export const addresses = mysqlTable("addresses", {
  ...id,
  userId:    fk("user_id").references(() => users.id),
  label:     varchar("label", { length: 50 }).default("Home"),
  street:    text("street").notNull(),
  city:      varchar("city", { length: 100 }).notNull(),
  state:     varchar("state", { length: 100 }).notNull(),
  zip:       varchar("zip", { length: 20 }).notNull(),
  country:   varchar("country", { length: 100 }).default("India"),
  isDefault: boolean("is_default").default(false),
});

// ── Retailers ─────────────────────────────────────────────────────────────────
export const retailers = mysqlTable("retailers", {
  ...id,
  userId:          fk("user_id").unique().references(() => users.id),
  businessName:    varchar("business_name", { length: 255 }).notNull(),
  gstNumber:       varchar("gst_number", { length: 50 }),
  businessAddress: text("business_address"),
  bankAccount:     varchar("bank_account", { length: 100 }),
  bankIfsc:        varchar("bank_ifsc", { length: 20 }),
  status:          mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  createdAt:       timestamp("created_at").defaultNow(),
});

// ── Categories ────────────────────────────────────────────────────────────────
export const categories = mysqlTable("categories", {
  ...id,
  name:        varchar("name", { length: 100 }).notNull().unique(),
  slug:        varchar("slug", { length: 100 }).notNull().unique(),
  icon:        text("icon"),
  image:       text("image"),
  description: text("description"),
});

// ── Products ──────────────────────────────────────────────────────────────────
export const products = mysqlTable("products", {
  ...id,
  retailerId:   fk("retailer_id").references(() => retailers.id),
  categoryId:   fk("category_id").references(() => categories.id),
  name:         varchar("name", { length: 255 }).notNull(),
  slug:         varchar("slug", { length: 255 }).notNull().unique(),
  description:  text("description"),
  price:        decimal("price", { precision: 10, scale: 2 }).notNull(),
  comparePrice: decimal("compare_price", { precision: 10, scale: 2 }),
  images:       json("images").$type<string[]>().default([]),
  variants:     json("variants").$type<{ sizes?: string[]; colors?: string[] }>().default({}),
  stock:        int("stock").default(0).notNull(),
  brand:        varchar("brand", { length: 100 }),
  tags:         json("tags").$type<string[]>().default([]),
  avgRating:    decimal("avg_rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount:  int("review_count").default(0),
  isFeatured:   boolean("is_featured").default(false),
  isActive:     boolean("is_active").default(true),
  createdAt:    timestamp("created_at").defaultNow(),
}, (t) => ({
  catIdx:     index("products_category_idx").on(t.categoryId),
  retIdx:     index("products_retailer_idx").on(t.retailerId),
  nameIdx:    index("products_name_idx").on(t.name),
}));

// ── Cart ──────────────────────────────────────────────────────────────────────
export const cartItems = mysqlTable("cart_items", {
  ...id,
  userId:        fk("user_id").references(() => users.id),
  productId:     fk("product_id").references(() => products.id),
  quantity:      int("quantity").default(1).notNull(),
  selectedSize:  varchar("selected_size", { length: 50 }),
  selectedColor: varchar("selected_color", { length: 50 }),
});

// ── Wishlist ──────────────────────────────────────────────────────────────────
export const wishlist = mysqlTable("wishlist", {
  ...id,
  userId:    fk("user_id").references(() => users.id),
  productId: fk("product_id").references(() => products.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// ── Orders ────────────────────────────────────────────────────────────────────
export const orders = mysqlTable("orders", {
  ...id,
  userId:         fk("user_id").references(() => users.id),
  addressId:      fkN("address_id").references(() => addresses.id),
  status:         mysqlEnum("status", ["pending", "confirmed", "shipped", "delivered", "cancelled"]).default("pending").notNull(),
  totalAmount:    decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod:  varchar("payment_method", { length: 50 }).default("COD"),
  paymentStatus:  varchar("payment_status", { length: 50 }).default("pending"),
  trackingNumber: varchar("tracking_number", { length: 100 }),
  notes:          text("notes"),
  createdAt:      timestamp("created_at").defaultNow(),
  updatedAt:      timestamp("updated_at").defaultNow(),
});

export const orderItems = mysqlTable("order_items", {
  ...id,
  orderId:       fk("order_id").references(() => orders.id),
  productId:     fk("product_id").references(() => products.id),
  retailerId:    fk("retailer_id").references(() => retailers.id),
  quantity:      int("quantity").notNull(),
  price:         decimal("price", { precision: 10, scale: 2 }).notNull(),
  selectedSize:  varchar("selected_size", { length: 50 }),
  selectedColor: varchar("selected_color", { length: 50 }),
});

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviews = mysqlTable("reviews", {
  ...id,
  userId:    fk("user_id").references(() => users.id),
  productId: fk("product_id").references(() => products.id),
  rating:    int("rating").notNull(),
  title:     varchar("title", { length: 255 }),
  body:      text("body"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ── Q&A ───────────────────────────────────────────────────────────────────────
export const questions = mysqlTable("questions", {
  ...id,
  userId:    fk("user_id").references(() => users.id),
  productId: fk("product_id").references(() => products.id),
  question:  text("question").notNull(),
  answer:    text("answer"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ── Recently Viewed ────────────────────────────────────────────────────────────
export const recentlyViewed = mysqlTable("recently_viewed", {
  ...id,
  userId:    fk("user_id").references(() => users.id),
  productId: fk("product_id").references(() => products.id),
  viewedAt:  timestamp("viewed_at").defaultNow(),
});

// ── Relations ─────────────────────────────────────────────────────────────────
export const usersRelations = relations(users, ({ one, many }) => ({
  retailer:  one(retailers, { fields: [users.id], references: [retailers.userId] }),
  addresses: many(addresses),
  orders:    many(orders),
  reviews:   many(reviews),
  wishlist:  many(wishlist),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  retailer:   one(retailers, { fields: [products.retailerId], references: [retailers.id] }),
  category:   one(categories, { fields: [products.categoryId], references: [categories.id] }),
  reviews:    many(reviews),
  orderItems: many(orderItems),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user:    one(users, { fields: [orders.userId], references: [users.id] }),
  address: one(addresses, { fields: [orders.addressId], references: [addresses.id] }),
  items:   many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order:    one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product:  one(products, { fields: [orderItems.productId], references: [products.id] }),
  retailer: one(retailers, { fields: [orderItems.retailerId], references: [retailers.id] }),
}));

// ── Types ─────────────────────────────────────────────────────────────────────
export type User      = typeof users.$inferSelect;
export type Retailer  = typeof retailers.$inferSelect;
export type Product   = typeof products.$inferSelect;
export type Order     = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type CartItem  = typeof cartItems.$inferSelect;
export type Review    = typeof reviews.$inferSelect;
export type Category  = typeof categories.$inferSelect;
