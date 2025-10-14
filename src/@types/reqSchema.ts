import z from "zod";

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

export const loginBodySchema = z.object({
  userName: z.string("user name is required"),
  password: z.string("password is required"),
});

export const verifyEmailParams = z.object({
  verifyingToken: z.string("No token recieved"),
});

export const forgotPasswordBodySchema = z.object({
  email: z.string("Please provide a valid email address"),
});

export const resetForgotPasswordBodySchema = z.object({
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(32, "Password can be at most 32 characters")
    .regex(
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/,
      "Password must include uppercase, lowercase, and number"
    ),
  confirmPassword: z
    .string()
    .min(8, "Password must be at least 8 characters long"),
});

export const changePasswordBodySchema = resetForgotPasswordBodySchema
  .extend({
    oldPassword: z.string("Old password is required"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"], //error path points to confirm password field
  });
//password matching
resetForgotPasswordBodySchema.refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    error: "Passwords do not match",
    path: ["confirmPassword"], //error path points to confirm password field
  }
);

export type LoginUsrBodySchema = z.infer<typeof loginBodySchema>;
export type RegisterUserBodySchema = z.infer<typeof registerBodySchema>;
export type ParamsVerifyEmail = z.infer<typeof verifyEmailParams>;
export type ForgotPasswordBodySchema = z.infer<typeof forgotPasswordBodySchema>;
export type ResetPasswordBodySchema = z.infer<
  typeof resetForgotPasswordBodySchema
>;
export type ChangePasswordBodySchmea = z.infer<typeof changePasswordBodySchema>;
