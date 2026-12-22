import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import {
    SignupInputValidator,
    LoginInputValidator,
} from "../middleware/ZodMiddlewares.js";
import { createToken } from "../middleware/Auth.js";
import { pool } from "../db.js";

export async function Signup(req: Request, res: Response) {
    const parsed = SignupInputValidator.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ message: parsed.error.issues[0].message });
    const { name, email, password } = parsed.data;
    const hash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
        "INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING id",
        [name, email, hash],
    );
    if (!rows.length)
        return res
            .status(409)
            .json({ message: "This email is already registered." });
    res.status(201).json({ name, token: createToken(rows[0].id) });
}

export async function Login(req: Request, res: Response) {
    const parsed = LoginInputValidator.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ message: parsed.error.issues[0].message });
    const { email, password, rememberMe } = parsed.data;
    const {
        rows: [user],
    } = await pool.query(
        "SELECT id,name,password_hash FROM users WHERE email=$1",
        [email],
    );
    if (!user || !(await bcrypt.compare(password, user.password_hash)))
        return res.status(401).json({ message: "Incorrect email or password." });
    res.json({ name: user.name, token: createToken(user.id, rememberMe) });
}
