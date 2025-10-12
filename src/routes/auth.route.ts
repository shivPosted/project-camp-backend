import { Router } from "express";
import validateSchema from "../validaters/validateZodSchema.ts";
import { loginUser, registerUser } from "../controllers/auth.controller.ts";
import { loginBodySchema, registerBodySchema } from "../@types/reqSchema.ts";

const authRouter = Router();

authRouter.post(
  "/register",
  validateSchema(registerBodySchema, "body"),
  registerUser
);

authRouter.post("/login", validateSchema(loginBodySchema, "body"), loginUser);
export default authRouter;
