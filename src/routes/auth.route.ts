import { Router } from "express";
import validateSchema from "../validaters/validateZodSchema.ts";
import {
  loginUser,
  logoutUser,
  registerUser,
  resendVerificationMail,
  verifyEmail,
} from "../controllers/auth.controller.ts";
import {
  loginBodySchema,
  registerBodySchema,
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
export default authRouter;
