import { Router } from "express";
import { pool } from "../db/index";
import { requireAdmin } from "../middleware";

const router = Router();
router.use(requireAdmin);

router.get("/stats", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [[u]]: any   = await conn.execute("SELECT COUNT(*) as v FROM users");
    const [[o]]: any   = await conn.execute("SELECT COUNT(*) as v FROM orders");
    const [[p]]: any   = await conn.execute("SELECT COUNT(*) as v FROM products");
    const [[rev]]: any = await conn.execute("SELECT COALESCE(SUM(total_amount),0) as v FROM orders");
    const [[pend]]: any= await conn.execute("SELECT COUNT(*) as v FROM retailers WHERE status='pending'");
    conn.release();
    res.json({ totalUsers: u.v, totalOrders: o.v, totalProducts: p.v, totalRevenue: rev.v, pendingRetailers: pend.v });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.get("/retailers", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [rows]: any = await conn.execute(
      "SELECT r.id, r.business_name as businessName, r.gst_number as gstNumber, r.status, r.created_at as createdAt, u.name as userName, u.email as userEmail FROM retailers r JOIN users u ON r.user_id=u.id ORDER BY r.created_at DESC"
    );
    conn.release();
    res.json(rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.put("/retailers/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const conn = await pool.getConnection();
    await conn.execute("UPDATE retailers SET status=? WHERE id=?", [status, req.params.id]);
    const [updated]: any = await conn.execute("SELECT * FROM retailers WHERE id=? LIMIT 1", [req.params.id]);
    conn.release();
    res.json(updated[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.get("/users", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [rows]: any = await conn.execute("SELECT id, name, email, role, created_at as createdAt FROM users ORDER BY created_at DESC");
    conn.release();
    res.json(rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.get("/orders", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [rows]: any = await conn.execute("SELECT * FROM orders ORDER BY created_at DESC LIMIT 100");
    conn.release();
    res.json(rows.map((o: any) => ({ ...o, totalAmount: o.total_amount, trackingNumber: o.tracking_number })));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.put("/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const conn = await pool.getConnection();
    await conn.execute("UPDATE orders SET status=?, updated_at=NOW() WHERE id=?", [status, req.params.id]);
    const [updated]: any = await conn.execute("SELECT * FROM orders WHERE id=? LIMIT 1", [req.params.id]);
    conn.release();
    res.json(updated[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.get("/categories", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [rows]: any = await conn.execute("SELECT * FROM categories");
    conn.release();
    res.json(rows);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.post("/categories", async (req, res) => {
  try {
    const { name, slug, icon, description } = req.body;
    const conn = await pool.getConnection();
    await conn.execute("INSERT INTO categories (name, slug, icon, description) VALUES (?,?,?,?)", [name, slug, icon || null, description || null]);
    const [newCat]: any = await conn.execute("SELECT * FROM categories WHERE slug=? LIMIT 1", [slug]);
    conn.release();
    res.json(newCat[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.put("/products/:id/feature", async (req, res) => {
  try {
    const { isFeatured } = req.body;
    const conn = await pool.getConnection();
    await conn.execute("UPDATE products SET is_featured=? WHERE id=?", [isFeatured ? 1 : 0, req.params.id]);
    const [updated]: any = await conn.execute("SELECT * FROM products WHERE id=? LIMIT 1", [req.params.id]);
    conn.release();
    res.json(updated[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default router;
