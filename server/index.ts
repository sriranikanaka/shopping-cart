import "dotenv/config";
import express from "express";
import session from "express-session";
import MySQLStore from "express-mysql-session";
import { pool } from "./db/index";
import authRoutes     from "./routes/auth";
import productRoutes  from "./routes/products";
import cartRoutes     from "./routes/cart";
import orderRoutes    from "./routes/orders";
import retailerRoutes from "./routes/retailer";
import adminRoutes    from "./routes/admin";
import aiRoutes       from "./routes/ai";
import path from "path";

// Prevent unhandled MySQL/pool errors from crashing the process
process.on("unhandledRejection", (reason) => {
  console.error("[unhandledRejection]", reason);
});
process.on("uncaughtException", (err) => {
  console.error("[uncaughtException]", err.message);
});

const app = express();

// @ts-ignore
const SessionStore = MySQLStore(session);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    // @ts-ignore
    store: new SessionStore({}, pool),
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: true },
  })
);

// Global error handler — returns JSON instead of crashing
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error("[express error]", err.message);
  res.status(500).json({ error: err.message || "Internal server error" });
});

app.use("/api/auth",      authRoutes);
app.use("/api/products",  productRoutes);
app.use("/api/cart",      cartRoutes);
app.use("/api/orders",    orderRoutes);
app.use("/api/retailer",  retailerRoutes);
app.use("/api/admin",     adminRoutes);
app.use("/api/ai",        aiRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../dist/public")));
  app.get("*", (_, res) => res.sendFile(path.join(__dirname, "../dist/public/index.html")));
}

const PORT = parseInt(String(process.env.PORT || 3000));

function startServer(port: number) {
  const server = app.listen(port, () =>
    console.log(`🚀 Luxe Market → http://localhost:${port}`)
  );
  server.on("error", (err: any) => {
    if (err.code === "EADDRINUSE") {
      console.log(`⚠️  Port ${port} in use, trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error("[server error]", err.message);
    }
  });
  // Increase timeout so long DB queries don’t drop the connection
  server.keepAliveTimeout = 65000;
  server.headersTimeout   = 66000;
}

startServer(PORT);

declare module "express-session" {
  interface SessionData { userId: number; userRole: string; }
}