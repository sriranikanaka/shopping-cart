import { Router } from "express";
import { pool } from "../db/index";
import { db } from "../db/index";
import { products, categories, reviews, questions, recentlyViewed, retailers, users } from "../db/schema";
import { eq, and, gte, lte, desc, sql, like, or } from "drizzle-orm";

const router = Router();

// GET /api/products — list with filters
router.get("/", async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, brand, sort = "newest", page = "1", limit = "24" } = req.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const lim    = parseInt(limit);

    const conditions: string[] = ["p.is_active = 1"];
    const params: (string | number)[] = [];

    if (category)  { conditions.push("c.slug = ?");                             params.push(category.toLowerCase()); }
    if (search)    { conditions.push("(p.name LIKE ? OR p.brand LIKE ?)");       params.push(`%${search}%`, `%${search}%`); }
    if (minPrice)  { conditions.push("p.price >= ?");                            params.push(parseFloat(minPrice)); }
    if (maxPrice)  { conditions.push("p.price <= ?");                            params.push(parseFloat(maxPrice)); }
    if (brand)     { conditions.push("p.brand LIKE ?");                          params.push(`%${brand}%`); }

    const where   = conditions.join(" AND ");
    const orderBy = sort === "price-asc" ? "p.price ASC"
                  : sort === "price-desc" ? "p.price DESC"
                  : sort === "rating"     ? "p.avg_rating DESC"
                  :                         "p.created_at DESC";

    // Inline LIMIT/OFFSET as integers directly in the SQL string
    // to avoid mysql2 prepared-statement type mismatch
    const selectSQL = `SELECT p.id, p.name, p.slug, p.price,
        p.compare_price as comparePrice, p.images, p.brand,
        p.avg_rating as avgRating, p.review_count as reviewCount,
        p.stock, p.is_featured as isFeatured,
        p.category_id as categoryId, c.name as categoryName
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE ${where}
      ORDER BY ${orderBy}
      LIMIT ${lim} OFFSET ${offset}`;

    const countSQL = `SELECT COUNT(*) as total
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE ${where}`;

    const conn = await pool.getConnection();
    const [rows]: any     = await conn.execute(selectSQL, params);
    const [countRow]: any = await conn.execute(countSQL, params);
    conn.release();

    const total  = countRow[0].total;
    const parsed = rows.map((r: any) => ({ ...r, images: tryParse(r.images, []) }));
    res.json({ products: parsed, total, page: parseInt(page), pages: Math.ceil(total / lim) });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

function tryParse(val: any, fallback: any) {
  try { return typeof val === "string" ? JSON.parse(val) : val ?? fallback; }
  catch { return fallback; }
}

// GET featured / top-rated / deals
router.get("/featured", async (req, res) => {
  const conn = await pool.getConnection();
  const [rows]: any = await conn.execute("SELECT * FROM products WHERE is_featured=1 AND is_active=1 ORDER BY avg_rating DESC LIMIT 12");
  conn.release();
  res.json(rows.map((r: any) => ({ ...r, images: tryParse(r.images, []) })));
});

router.get("/top-rated", async (req, res) => {
  const conn = await pool.getConnection();
  const [rows]: any = await conn.execute("SELECT * FROM products WHERE is_active=1 ORDER BY avg_rating DESC LIMIT 12");
  conn.release();
  res.json(rows.map((r: any) => ({ ...r, images: tryParse(r.images, []) })));
});

router.get("/deals", async (req, res) => {
  const conn = await pool.getConnection();
  const [rows]: any = await conn.execute("SELECT * FROM products WHERE is_active=1 AND compare_price IS NOT NULL ORDER BY created_at DESC LIMIT 12");
  conn.release();
  res.json(rows.map((r: any) => ({ ...r, images: tryParse(r.images, []) })));
});

router.get("/categories", async (req, res) => {
  const cats = await db.select().from(categories);
  res.json(cats);
});

// GET recently viewed
router.get("/user/recently-viewed", async (req, res) => {
  if (!req.session.userId) return res.json([]);
  const conn = await pool.getConnection();
  const [rows]: any = await conn.execute(
    "SELECT p.id, p.name, p.price, p.images, p.avg_rating as avgRating, p.slug FROM recently_viewed rv JOIN products p ON rv.product_id = p.id WHERE rv.user_id=? ORDER BY rv.viewed_at DESC LIMIT 8",
    [req.session.userId]
  );
  conn.release();
  res.json(rows.map((r: any) => ({ ...r, images: tryParse(r.images, []) })));
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const id   = parseInt(req.params.id);
    const conn = await pool.getConnection();

    const [pRows]: any = await conn.execute(
      "SELECT p.*, c.name as categoryName, r.business_name as businessName FROM products p LEFT JOIN categories c ON p.category_id=c.id LEFT JOIN retailers r ON p.retailer_id=r.id WHERE p.id=? LIMIT 1",
      [id]
    );
    if (!pRows[0]) { conn.release(); return res.status(404).json({ error: "Product not found" }); }

    const [revRows]: any = await conn.execute(
      "SELECT rv.*, u.name as userName FROM reviews rv JOIN users u ON rv.user_id=u.id WHERE rv.product_id=? ORDER BY rv.created_at DESC LIMIT 10",
      [id]
    );
    const [qRows]: any = await conn.execute(
      "SELECT q.*, u.name as userName FROM questions q JOIN users u ON q.user_id=u.id WHERE q.product_id=? LIMIT 10",
      [id]
    );
    const [related]: any = await conn.execute(
      "SELECT * FROM products WHERE category_id=? AND is_active=1 AND id!=? LIMIT 6",
      [pRows[0].category_id, id]
    );
    conn.release();

    if (req.session.userId) {
      const c2 = await pool.getConnection();
      await c2.execute("INSERT IGNORE INTO recently_viewed (user_id, product_id) VALUES (?,?)", [req.session.userId, id]);
      c2.release();
    }

    const product = {
      ...pRows[0],
      comparePrice: pRows[0].compare_price,
      avgRating:    pRows[0].avg_rating,
      reviewCount:  pRows[0].review_count,
      categoryId:   pRows[0].category_id,
      retailerId:   pRows[0].retailer_id,
      isFeatured:   pRows[0].is_featured,
      isActive:     pRows[0].is_active,
      images:       tryParse(pRows[0].images, []),
      variants:     tryParse(pRows[0].variants, {}),
    };

    res.json({ ...product, reviews: revRows, questions: qRows, related: related.map((r: any) => ({ ...r, images: tryParse(r.images, []) })) });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST review
router.post("/:id/reviews", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });
  const { rating, title, body } = req.body;
  const productId = parseInt(req.params.id);
  await db.insert(reviews).values({ userId: req.session.userId, productId, rating, title, body });
  const conn = await pool.getConnection();
  const [avgRow]: any = await conn.execute("SELECT AVG(rating) as avg, COUNT(*) as cnt FROM reviews WHERE product_id=?", [productId]);
  await conn.execute("UPDATE products SET avg_rating=?, review_count=? WHERE id=?", [avgRow[0].avg, avgRow[0].cnt, productId]);
  conn.release();
  res.json({ ok: true });
});

// POST question
router.post("/:id/questions", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });
  const { question } = req.body;
  await db.insert(questions).values({ userId: req.session.userId, productId: parseInt(req.params.id), question });
  res.json({ ok: true });
});

export default router;
