import { Router } from "express";
import { pool } from "../db/index";
import { requireRetailer } from "../middleware";

const router = Router();
router.use(requireRetailer);

function tryParse(val: any, fb: any) {
  try { return typeof val === "string" ? JSON.parse(val) : val ?? fb; } catch { return fb; }
}

async function getRetailerId(userId: number): Promise<number | null> {
  const conn = await pool.getConnection();
  const [rows]: any = await conn.execute("SELECT id FROM retailers WHERE user_id=? LIMIT 1", [userId]);
  conn.release();
  return rows[0]?.id || null;
}

// Dashboard stats
router.get("/stats", async (req, res) => {
  try {
    const rId = await getRetailerId(req.session.userId!);
    if (!rId) return res.status(404).json({ error: "Retailer not found" });

    const conn = await pool.getConnection();
    const [p]: any = await conn.execute("SELECT COUNT(*) as total FROM products WHERE retailer_id=?", [rId]);
    const [r]: any = await conn.execute("SELECT COALESCE(SUM(oi.price * oi.quantity),0) as revenue FROM order_items oi WHERE oi.retailer_id=?", [rId]);
    const [pend]: any = await conn.execute("SELECT COUNT(*) as pending FROM order_items oi JOIN orders o ON oi.order_id=o.id WHERE oi.retailer_id=? AND o.status='pending'", [rId]);
    const [monthly]: any = await conn.execute(
      "SELECT DATE_FORMAT(o.created_at,'%Y-%m-01') as month, SUM(oi.price * oi.quantity) as revenue FROM order_items oi JOIN orders o ON oi.order_id=o.id WHERE oi.retailer_id=? GROUP BY DATE_FORMAT(o.created_at,'%Y-%m-01') ORDER BY month DESC LIMIT 6",
      [rId]
    );
    conn.release();
    res.json({ totalProducts: p[0].total, totalRevenue: r[0].revenue, pendingOrders: pend[0].pending, monthlyRevenue: monthly });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Products CRUD
router.get("/products", async (req, res) => {
  try {
    const rId = await getRetailerId(req.session.userId!);
    const conn = await pool.getConnection();
    const [rows]: any = await conn.execute("SELECT * FROM products WHERE retailer_id=? ORDER BY created_at DESC", [rId]);
    conn.release();
    res.json(rows.map((r: any) => ({ ...r, images: tryParse(r.images, []), variants: tryParse(r.variants, {}) })));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.post("/products", async (req, res) => {
  try {
    const rId = await getRetailerId(req.session.userId!);
    const conn = await pool.getConnection();
    const [retRow]: any = await conn.execute("SELECT status FROM retailers WHERE id=? LIMIT 1", [rId]);
    if (!retRow[0] || retRow[0].status !== "approved") { conn.release(); return res.status(403).json({ error: "Account not approved yet" }); }

    const { name, description, price, comparePrice, categoryId, images, variants, stock, brand, tags } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
    await conn.execute(
      "INSERT INTO products (retailer_id, category_id, name, slug, description, price, compare_price, images, variants, stock, brand, tags, is_active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)",
      [rId, categoryId, name, slug, description || null, price, comparePrice || null, JSON.stringify(images || []), JSON.stringify(variants || {}), stock || 0, brand || null, JSON.stringify(tags || [])]
    );
    const [newP]: any = await conn.execute("SELECT * FROM products WHERE slug=? LIMIT 1", [slug]);
    conn.release();
    res.json({ ...newP[0], images: tryParse(newP[0].images, []) });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.put("/products/:id", async (req, res) => {
  try {
    const rId = await getRetailerId(req.session.userId!);
    const { name, description, price, comparePrice, categoryId, images, variants, stock, brand } = req.body;
    const conn = await pool.getConnection();
    await conn.execute(
      "UPDATE products SET name=?, description=?, price=?, compare_price=?, category_id=?, images=?, variants=?, stock=?, brand=? WHERE id=? AND retailer_id=?",
      [name, description, price, comparePrice || null, categoryId, JSON.stringify(images || []), JSON.stringify(variants || {}), stock, brand, req.params.id, rId]
    );
    const [updated]: any = await conn.execute("SELECT * FROM products WHERE id=? LIMIT 1", [req.params.id]);
    conn.release();
    res.json({ ...updated[0], images: tryParse(updated[0].images, []) });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const rId = await getRetailerId(req.session.userId!);
    const conn = await pool.getConnection();
    await conn.execute("UPDATE products SET is_active=0 WHERE id=? AND retailer_id=?", [req.params.id, rId]);
    conn.release();
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Orders
router.get("/orders", async (req, res) => {
  try {
    const rId = await getRetailerId(req.session.userId!);
    const conn = await pool.getConnection();
    const [rows]: any = await conn.execute(
      "SELECT oi.order_id as orderId, o.status, o.created_at as createdAt, o.total_amount as totalAmount, o.tracking_number as trackingNumber, p.name as productName, oi.quantity, oi.price FROM order_items oi JOIN orders o ON oi.order_id=o.id JOIN products p ON oi.product_id=p.id WHERE oi.retailer_id=? ORDER BY o.created_at DESC",
      [rId]
    );
    conn.release();
    res.json(rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.put("/orders/:orderId/status", async (req, res) => {
  try {
    const { status } = req.body;
    const conn = await pool.getConnection();
    await conn.execute("UPDATE orders SET status=?, updated_at=NOW() WHERE id=?", [status, req.params.orderId]);
    const [updated]: any = await conn.execute("SELECT * FROM orders WHERE id=? LIMIT 1", [req.params.orderId]);
    conn.release();
    res.json(updated[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default router;
