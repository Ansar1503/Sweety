import z from "zod";

export const SignupInputValidator = z.object({
    name: z.string(),
    email: z.string(),
    password: z.string(),
})