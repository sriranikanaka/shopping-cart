import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, pool } from "../db/index";
import { users, retailers, addresses } from "../db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, role = "customer", businessName, gstNumber, businessAddress, bankAccount, bankIfsc } = req.body;
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length) return res.status(400).json({ error: "Email already registered" });

    const hash = await bcrypt.hash(password, 10);
    await db.insert(users).values({ name, email, password: hash, phone, role });

    const conn = await pool.getConnection();
    const [rows]: any = await conn.execute("SELECT * FROM users WHERE email=? LIMIT 1", [email]);
    const user = rows[0];
    conn.release();

    if (role === "retailer") {
      await db.insert(retailers).values({ userId: user.id, businessName, gstNumber, businessAddress, bankAccount, bankIfsc, status: "pending" });
    }

    req.session.userId   = user.id;
    req.session.userRole = user.role;
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !await bcrypt.compare(password, user.password))
      return res.status(401).json({ error: "Invalid credentials" });

    req.session.userId   = user.id;
    req.session.userRole = user.role;

    let retailerInfo = null;
    if (user.role === "retailer") {
      const [r] = await db.select().from(retailers).where(eq(retailers.userId, user.id)).limit(1);
      retailerInfo = r || null;
    }
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, retailer: retailerInfo } });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

router.get("/me", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Not authenticated" });
  const [user] = await db.select().from(users).where(eq(users.id, req.session.userId)).limit(1);
  if (!user) return res.status(404).json({ error: "User not found" });

  let retailerInfo = null;
  if (user.role === "retailer") {
    const [r] = await db.select().from(retailers).where(eq(retailers.userId, user.id)).limit(1);
    retailerInfo = r || null;
  }
  const userAddresses = await db.select().from(addresses).where(eq(addresses.userId, user.id));
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, retailer: retailerInfo, addresses: userAddresses } });
});

router.put("/profile", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });
  const { name, phone } = req.body;
  await db.update(users).set({ name, phone }).where(eq(users.id, req.session.userId));
  const [updated] = await db.select().from(users).where(eq(users.id, req.session.userId)).limit(1);
  res.json({ user: updated });
});

router.post("/address", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });
  const { label, street, city, state, zip, country, isDefault } = req.body;
  await db.insert(addresses).values({ userId: req.session.userId, label, street, city, state, zip, country, isDefault });
  const conn = await pool.getConnection();
  const [rows]: any = await conn.execute("SELECT * FROM addresses WHERE user_id=? ORDER BY id DESC LIMIT 1", [req.session.userId]);
  conn.release();
  res.json(rows[0]);
});

export default router;
