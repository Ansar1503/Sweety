import { pool } from "./db.js";

try {
  await pool.query(`
CREATE TABLE IF NOT EXISTS users (
 id serial PRIMARY KEY,
 name text NOT NULL,
 email text UNIQUE NOT NULL,
 password_hash text NOT NULL
);
CREATE TABLE IF NOT EXISTS readings (
 id serial PRIMARY KEY,
 user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 date date NOT NULL,
 slot smallint NOT NULL CHECK (slot BETWEEN 1 AND 4),
 value smallint NOT NULL CHECK (value BETWEEN 40 AND 600),
 UNIQUE (user_id, date, slot)
);`);
} finally {
  await pool.end();
}
