import { Router } from "express";
import { pool } from "../db/index";
import { requireAuth } from "../middleware";

const router = Router();
router.use(requireAuth);

function tryParse(val: any, fb: any) {
  try { return typeof val === "string" ? JSON.parse(val) : val ?? fb; } catch { return fb; }
}

// GET all orders for current user
router.get("/", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [orders]: any = await conn.execute(
      "SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC",
      [req.session.userId]
    );
    for (const o of orders) {
      const [items]: any = await conn.execute(
        "SELECT oi.*, p.name, p.images FROM order_items oi JOIN products p ON oi.product_id=p.id WHERE oi.order_id=?",
        [o.id]
      );
      o.items = items.map((i: any) => ({ ...i, images: tryParse(i.images, []) }));
    }
    conn.release();
    res.json(orders);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST create order from cart
router.post("/", async (req, res) => {
  try {
    const { addressId, paymentMethod = "COD" } = req.body;
    const conn = await pool.getConnection();

    const [cart]: any = await conn.execute(
      "SELECT ci.*, p.price, p.retailer_id, p.stock FROM cart_items ci JOIN products p ON ci.product_id=p.id WHERE ci.user_id=?",
      [req.session.userId]
    );
    if (!cart.length) { conn.release(); return res.status(400).json({ error: "Cart is empty" }); }

    const total = cart.reduce((s: number, i: any) => s + parseFloat(i.price) * i.quantity, 0);
    const tracking = `LM${Date.now()}`;

    await conn.execute(
      "INSERT INTO orders (user_id, address_id, status, total_amount, payment_method, payment_status, tracking_number) VALUES (?,?,?,?,?,?,?)",
      [req.session.userId, addressId || null, "pending", total.toFixed(2), paymentMethod, "pending", tracking]
    );
    const [orderRow]: any = await conn.execute("SELECT LAST_INSERT_ID() as id");
    const orderId = orderRow[0].id;

    for (const item of cart) {
      await conn.execute(
        "INSERT INTO order_items (order_id, product_id, retailer_id, quantity, price, selected_size, selected_color) VALUES (?,?,?,?,?,?,?)",
        [orderId, item.product_id, item.retailer_id, item.quantity, item.price, item.selected_size || null, item.selected_color || null]
      );
    }

    await conn.execute("DELETE FROM cart_items WHERE user_id=?", [req.session.userId]);
    const [newOrder]: any = await conn.execute("SELECT * FROM orders WHERE id=? LIMIT 1", [orderId]);
    conn.release();
    res.json(newOrder[0]);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// GET single order
router.get("/:id", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [orders]: any = await conn.execute("SELECT * FROM orders WHERE id=? LIMIT 1", [req.params.id]);
    const order = orders[0];
    if (!order || order.user_id !== req.session.userId) { conn.release(); return res.status(404).json({ error: "Order not found" }); }

    const [items]: any = await conn.execute(
      "SELECT oi.*, p.name, p.images FROM order_items oi JOIN products p ON oi.product_id=p.id WHERE oi.order_id=?",
      [order.id]
    );
    let address = null;
    if (order.address_id) {
      const [addrRows]: any = await conn.execute("SELECT * FROM addresses WHERE id=? LIMIT 1", [order.address_id]);
      address = addrRows[0] || null;
    }
    conn.release();
    res.json({ ...order, totalAmount: order.total_amount, trackingNumber: order.tracking_number, items: items.map((i: any) => ({ ...i, images: tryParse(i.images, []) })), address });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// PATCH cancel order
router.patch("/:id/cancel", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [rows]: any = await conn.execute("SELECT * FROM orders WHERE id=? LIMIT 1", [req.params.id]);
    const order = rows[0];
    if (!order || order.user_id !== req.session.userId) { conn.release(); return res.status(404).json({ error: "Order not found" }); }
    if (order.status !== "pending") { conn.release(); return res.status(400).json({ error: "Only pending orders can be cancelled" }); }
    await conn.execute("UPDATE orders SET status='cancelled', updated_at=NOW() WHERE id=?", [req.params.id]);
    conn.release();
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default router;
