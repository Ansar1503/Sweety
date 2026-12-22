import type { Request, Response } from "express";
import { SignupInputValidator } from "../middleware/ZodMiddlewares.js";

export async function Signup(req: Request, res: Response) {
    const parsedData = await SignupInputValidator.safeParse(req.body)
    
    if (!parsedData.success) {
        console.log(parsedData.error.issues[0])
    }
    
}