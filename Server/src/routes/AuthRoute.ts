import { Router } from "express";
import { Signup } from "../controller/AuthController.js";

const router = Router();
router.post("/signup", Signup)


export default router;