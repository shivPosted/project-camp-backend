import z from "zod";
import type { registerBodySchema } from "../routes/auth.route.ts";

export type RegisterUserBodySchema = z.infer<typeof registerBodySchema>;
