import { Router } from "express";
import { pool } from "../db/index";
import { db } from "../db/index";
import { cartItems, wishlist } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middleware";

const router = Router();
router.use(requireAuth);

function tryParse(val: any, fb: any) {
  try { return typeof val === "string" ? JSON.parse(val) : val ?? fb; } catch { return fb; }
}

router.get("/", async (req, res) => {
  const conn = await pool.getConnection();
  const [rows]: any = await conn.execute(
    "SELECT ci.id, ci.quantity, ci.selected_size as selectedSize, ci.selected_color as selectedColor, p.id as productId, p.name, p.price, p.images, p.stock, p.brand FROM cart_items ci JOIN products p ON ci.product_id=p.id WHERE ci.user_id=?",
    [req.session.userId]
  );
  conn.release();
  res.json(rows.map((r: any) => ({ ...r, images: tryParse(r.images, []) })));
});

router.post("/", async (req, res) => {
  const { productId, quantity = 1, selectedSize, selectedColor } = req.body;
  const conn = await pool.getConnection();
  const [existing]: any = await conn.execute("SELECT * FROM cart_items WHERE user_id=? AND product_id=? LIMIT 1", [req.session.userId, productId]);
  if (existing[0]) {
    await conn.execute("UPDATE cart_items SET quantity=? WHERE id=?", [existing[0].quantity + quantity, existing[0].id]);
    const [updated]: any = await conn.execute("SELECT * FROM cart_items WHERE id=? LIMIT 1", [existing[0].id]);
    conn.release();
    return res.json(updated[0]);
  }
  await conn.execute("INSERT INTO cart_items (user_id, product_id, quantity, selected_size, selected_color) VALUES (?,?,?,?,?)", [req.session.userId, productId, quantity, selectedSize || null, selectedColor || null]);
  const [newItem]: any = await conn.execute("SELECT * FROM cart_items WHERE user_id=? AND product_id=? LIMIT 1", [req.session.userId, productId]);
  conn.release();
  res.json(newItem[0]);
});

router.put("/:id", async (req, res) => {
  const { quantity } = req.body;
  const conn = await pool.getConnection();
  if (quantity < 1) {
    await conn.execute("DELETE FROM cart_items WHERE id=? AND user_id=?", [req.params.id, req.session.userId]);
    conn.release();
    return res.json({ deleted: true });
  }
  await conn.execute("UPDATE cart_items SET quantity=? WHERE id=? AND user_id=?", [quantity, req.params.id, req.session.userId]);
  const [updated]: any = await conn.execute("SELECT * FROM cart_items WHERE id=? LIMIT 1", [req.params.id]);
  conn.release();
  res.json(updated[0]);
});

router.delete("/:id", async (req, res) => {
  const conn = await pool.getConnection();
  await conn.execute("DELETE FROM cart_items WHERE id=? AND user_id=?", [req.params.id, req.session.userId]);
  conn.release();
  res.json({ ok: true });
});

router.delete("/", async (req, res) => {
  const conn = await pool.getConnection();
  await conn.execute("DELETE FROM cart_items WHERE user_id=?", [req.session.userId]);
  conn.release();
  res.json({ ok: true });
});

// Wishlist
router.get("/wishlist", async (req, res) => {
  const conn = await pool.getConnection();
  const [rows]: any = await conn.execute(
    "SELECT w.id, p.id as productId, p.name, p.price, p.images, p.avg_rating as avgRating FROM wishlist w JOIN products p ON w.product_id=p.id WHERE w.user_id=?",
    [req.session.userId]
  );
  conn.release();
  res.json(rows.map((r: any) => ({ ...r, images: tryParse(r.images, []) })));
});

router.post("/wishlist", async (req, res) => {
  const { productId } = req.body;
  const conn = await pool.getConnection();
  const [existing]: any = await conn.execute("SELECT id FROM wishlist WHERE user_id=? AND product_id=? LIMIT 1", [req.session.userId, productId]);
  if (existing[0]) {
    await conn.execute("DELETE FROM wishlist WHERE id=?", [existing[0].id]);
    conn.release();
    return res.json({ wishlisted: false });
  }
  await conn.execute("INSERT INTO wishlist (user_id, product_id) VALUES (?,?)", [req.session.userId, productId]);
  conn.release();
  res.json({ wishlisted: true });
});

export default router;
