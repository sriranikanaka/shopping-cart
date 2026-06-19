import { Request, Response, NextFunction } from "express";
import { db } from "./db/index";
import { users } from "./db/schema";
import { eq } from "drizzle-orm";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });
  next();
}

export async function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });
    if (!roles.includes(req.session.userRole!)) return res.status(403).json({ error: "Forbidden" });
    next();
  };
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId || req.session.userRole !== "admin")
    return res.status(403).json({ error: "Admin access required" });
  next();
}

export async function requireRetailer(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId || req.session.userRole !== "retailer")
    return res.status(403).json({ error: "Retailer access required" });
  next();
}
