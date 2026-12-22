import bcrypt from "bcrypt";
import { pool } from "./db.js";
const email = "demo@example.com";
const password = "SweetyDemo123";
try {
  const hash = await bcrypt.hash(password, 12);
  const {
    rows: [user],
  } = await pool.query(
    `INSERT INTO users(name,email,password_hash)
 VALUES ('Ananya',$1,$2) ON CONFLICT(email) DO NOTHING RETURNING id`,
    [email, hash],
  );
  if (!user)
    console.log("Demo email already in use. Existing data left unchanged.");
  else {
    await pool.query(
      `INSERT INTO readings(user_id,date,slot,value)
 SELECT $1,current_date-d,s, (ARRAY[92,138,127,119])[s] + (d*7+s*3)%17
 FROM generate_series(0,60) d CROSS JOIN generate_series(1,4) s
 WHERE (d=0 AND s<4) OR (d>0 AND (d+s)%6<>0)`,
      [user.id],
    );
    console.log("Demo account ready.");
  }
} finally {
  await pool.end();
}
