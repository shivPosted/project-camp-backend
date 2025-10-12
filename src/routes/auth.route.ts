import { Router } from "express";
import z, { lowercase } from "zod";
import validateSchema from "../validaters/validateZodSchema.ts";
import { registerUser } from "../controllers/auth.controller.ts";

const authRouter = Router();

export const registerBodySchema = z.object({
  userName: z
    .string()
    .trim()
    .lowercase()
    .min(3, "Username should be at least 3 characters long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(32, "Password can be at most 32 characters")
    .regex(
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/,
      "Password must include uppercase, lowercase, and number"
    ),
  email: z.email("Invalid email address").trim().lowercase(),
  avatar: z
    .instanceof(File)
    .refine(
      (file) =>
        [
          "image/png",
          "image/jpeg",
          "image/jpg",
          "image/svg+xml",
          "image/gif",
        ].includes(file.type),
      { error: "Invalid image file type" }
    )
    .refine((file) => file.size < 5 * 1024 * 1024, {
      //file size less that 5 MB
      error: "File should be less than 5 MB",
    })
    .optional(),
  fullName: z
    .string()
    .min(3, "full name should be at least 3 characters long")
    .trim()
    .lowercase()
    .optional(),
});

authRouter.post(
  "/register",
  validateSchema(registerBodySchema, "body"),
  registerUser
);
export default authRouter;
