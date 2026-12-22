import "dotenv/config";
import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32)
  throw new Error("Set JWT_SECRET to at least 32 random characters");
export function createToken(id: number, remember = false) {
  return jwt.sign({ id }, secret!, { expiresIn: remember ? "7d" : "8h" });
}
export const requireLogin: RequestHandler = (req, res, next) => {
  const token = req.headers.authorization?.split("Bearer ")[1];
  try {
    const payload = jwt.verify(token || "", secret, { algorithms: ["HS256"] });
    if (typeof payload === "string" || !Number.isInteger(payload.id))
      throw new Error();
    res.locals.userId = payload.id;
  } catch {
    res.status(401).json({ message: "Please log in again." });
    return;
  }
  next();
};
