import readingRouter from "./routes/ReadingRoute.js";
import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import authRouter from "./routes/AuthRoute.js";

export const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use("/auth", authRouter);
app.use(readingRouter);

const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err.status === 400)
    return res.status(400).json({ message: "Invalid request." });
  console.error(err.code || err.name);
  res.status(500).json({ message: "Something went wrong. Please try again." });
};
app.use(handleError);
