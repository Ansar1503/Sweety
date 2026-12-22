import z from "zod";

export const LoginInputValidator = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (s) => Buffer.byteLength(s) <= 72,
      "Password must be at most 72 bytes",
    ),
  rememberMe: z.boolean().optional(),
});
export const SignupInputValidator = LoginInputValidator.extend({
  name: z.string().trim().min(1, "Name is required").max(100),
});
