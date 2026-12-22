import "dotenv/config";
import pg from "pg";

if (!process.env.DATABASE_URL)
  throw new Error("Set DATABASE_URL in Server/.env");
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  options: "-c timezone=Asia/Kolkata",
});
