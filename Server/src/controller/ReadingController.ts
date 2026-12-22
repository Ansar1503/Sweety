import type { Request, Response } from "express";
import { pool } from "../db.js";
import { readingDate, readingSchema } from "../middleware/ZodMiddlewares.js";
import z from "zod";

const slots = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner",
];
const idSchema = z.coerce.number().int().positive().max(2147483647);
const pagination = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export async function listReadings(req: Request, res: Response) {
  const result = pagination.safeParse(req.query);
  if (!result.success)
    return res.status(400).json({ message: "Invalid page or limit." });
  const { page, limit } = result.data;
  const { rows } = await pool.query(
    `SELECT id,date::text,slot,value FROM readings
 WHERE user_id=$1 ORDER BY readings.date DESC,slot LIMIT $2 OFFSET $3`,
    [res.locals.userId, limit, (page - 1) * limit],
  );
  res.json(rows);
}

export async function saveReading(req: Request, res: Response) {
  const result = readingSchema.safeParse(req.body);
  if (!result.success)
    return res.status(400).json({ message: result.error.issues[0].message });
  const { date, slot, value } = result.data;
  const userId = res.locals.userId;
  const id =
    req.params.id === undefined ? null : idSchema.safeParse(req.params.id).data;
  if (id === undefined)
    return res.status(400).json({ message: "Invalid reading id." });
  try {
    const params = [userId, date, slot, value];
    const { rows } =
      id === null
        ? await pool.query(
            "INSERT INTO readings(user_id,date,slot,value) VALUES($1,$2,$3,$4) RETURNING id",
            params,
          )
        : await pool.query(
            "UPDATE readings SET date=$2,slot=$3,value=$4 WHERE user_id=$1 AND id=$5 RETURNING id",
            [...params, id],
          );
    if (!rows.length)
      return res.status(404).json({ message: "Reading not found." });
    res
      .status(id === null ? 201 : 200)
      .json({ ...result.data, id: rows[0].id });
  } catch (error) {
    // PostgreSQL also enforces the slot limit for simultaneous submissions.
    if ((error as { code?: string }).code !== "23505") throw error;
    const { rowCount } = await pool.query(
      "SELECT id FROM readings WHERE user_id=$1 AND date=$2 AND id<>$3",
      [userId, date, id ?? 0],
    );
    const message =
      rowCount === 4
        ? "You can add only 4 readings per day."
        : `You already have a reading for ${slots[slot - 1]} on this date.`;
    res.status(409).json({ message });
  }
}

export async function deleteReading(req: Request, res: Response) {
  const id = idSchema.safeParse(req.params.id);
  if (!id.success)
    return res.status(400).json({ message: "Invalid reading id." });
  const { rowCount } = await pool.query(
    "DELETE FROM readings WHERE user_id=$1 AND id=$2",
    [res.locals.userId, id.data],
  );
  if (!rowCount) return res.status(404).json({ message: "Reading not found." });
  res.sendStatus(204);
}

export async function reports(req: Request, res: Response) {
  const parsed = readingDate.safeParse(req.query.date);
  if (!parsed.success)
    return res.status(400).json({ message: parsed.error.issues[0].message });
  const date = parsed.data;
  const start = date.slice(0, 8) + "01";
  const { rows } = await pool.query(
    `
 WITH periods(label,first_day,last_day) AS (
 VALUES ('daily',$2::date,$2::date),
 ('toDate',$3::date,$2::date),
 ('previous',($3::date - interval '1 month')::date,$3::date - 1)
 )
 SELECT label, first_day::text AS start,last_day::text AS end,
 max(value) AS highest,min(value) AS lowest,round(avg(value),1)::float AS average,count(r.id)::int AS count
 FROM periods LEFT JOIN readings r ON user_id=$1 AND r.date BETWEEN first_day AND last_day
 GROUP BY label,first_day,last_day`,
    [res.locals.userId, date, start],
  );
  const { rows: readings } = await pool.query(
    "SELECT id,date::text,slot,value FROM readings WHERE user_id=$1 AND date=$2 ORDER BY slot",
    [res.locals.userId, date],
  );
  res.json({
    readings,
    ...Object.fromEntries(rows.map((row) => [row.label, row])),
  });
}
