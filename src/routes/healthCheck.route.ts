import { Router } from "express";
import ApiResponse from "../utils/apiResponse.ts";
import z from "zod";
import validateSchema from "../validaters/validateZodSchema.ts";
import { healthCheck } from "../controllers/healthCheck.controller.ts";

const healthCheckRouter = Router();

const healthDummySchema = z.object({
  patientName: z
    .string()
    .min(3, "The patient name should be 3 characters long"),
  age: z.number(),
});

export type HealthDummyType = z.infer<typeof healthDummySchema>;

healthCheckRouter.post("/", validateSchema(healthDummySchema), healthCheck);
healthCheckRouter.get("/test", (req, res) => {
  return res.json({
    message: "everything working",
  });
});

export default healthCheckRouter;
