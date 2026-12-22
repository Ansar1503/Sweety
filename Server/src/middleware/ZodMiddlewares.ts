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

export function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
}
export const readingDate = z.iso
  .date("Please select a valid date.")
  .refine(
    (date) => date >= "0001-01-01" && date <= today(),
    "Date cannot be in the future.",
  );
const valueError = "Enter a whole number between 40 and 600 mg/dl.";
export const readingSchema = z.object({
  date: readingDate,
  slot: z.int().min(1).max(4),
  value: z
    .number({
      error: (issue) =>
        issue.input == null || issue.input === ""
          ? "Please enter a glucose value."
          : valueError,
    })
    .int(valueError)
    .min(40, valueError)
    .max(600, valueError),
});
