import { Router } from "express";
import validateSchema from "../validaters/validateZodSchema.ts";
import {
  changePassword,
  forgotPasswordRequest,
  loginUser,
  logoutUser,
  refreshToken,
  registerUser,
  resendVerificationMail,
  resetForgotPassword,
  verifyEmail,
} from "../controllers/auth.controller.ts";
import {
  changePasswordBodySchema,
  forgotPasswordBodySchema,
  loginBodySchema,
  registerBodySchema,
  resetForgotPasswordBodySchema,
  verifyEmailParams,
} from "../@types/reqSchema.ts";
import { authMiddleware } from "../middlewares/auth.middleware.ts";

const authRouter = Router();

authRouter.post(
  "/register",
  validateSchema(registerBodySchema, "body"),
  registerUser
);

authRouter.post("/login", validateSchema(loginBodySchema, "body"), loginUser);
authRouter.post("/logout", authMiddleware, logoutUser);
authRouter.post(
  "/verify-email/:verifyingToken",
  validateSchema(verifyEmailParams, "params"),
  verifyEmail
);
authRouter.post(
  "/resendVerificationMail",
  authMiddleware,
  resendVerificationMail
);
authRouter.post("/refreshToken", authMiddleware, refreshToken);

authRouter.post(
  "/forgotPasswordRequest",
  validateSchema(forgotPasswordBodySchema, "body"),
  forgotPasswordRequest
);
authRouter.post(
  "/resetPassword/:verifyingToken",
  validateSchema(verifyEmailParams, "params"),
  validateSchema(resetForgotPasswordBodySchema, "body"),
  resetForgotPassword
);

authRouter.post(
  "/changePassword",
  validateSchema(changePasswordBodySchema, "body"),
  authMiddleware,
  changePassword
);

export default authRouter;
