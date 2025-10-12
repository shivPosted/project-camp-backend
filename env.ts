import dotenv from "dotenv";
import { z, ZodError } from "zod";

const inDevelopment = process.env.NODE_ENV || "dev";

if (inDevelopment) {
  dotenv.config();
}

const envSchema = z.object({
  NODE_ENV: z.enum(["dev", "production", "test"]).default("dev"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  MONGODB_URI: z.string().startsWith("mongodb+srv://"),
  MONGODB_NAME: z.string().default("projectcamp"),
  PORT: z.coerce.number().positive().default(8001),
  SALT_ROUDS: z.coerce.number().positive().default(10),
  ACCESS_TOKEN_SECRET: z
    .string()
    .min(32, "Access token key must be at least 32 characters long"),
  REFRESH_TOKEN_SECRET: z
    .string()
    .min(32, "Access token key must be at least 32 characters long"),
  ACCESS_TOKEN_EXPIRY: z
    .string()
    .regex(
      /^(\d+[smhdwy])$|^\d+$/,
      "ACCESS_TOKEN_EXPIRY must be like '1d', '30m', or a number of seconds"
    )
    .default("1d"),
  REFRESH_TOKEN_EXPIRY: z
    .string()
    .regex(
      /^(\d+[smhdwy])$|^\d+$/,
      "REFRESH_TOKEN_EXPIRY must be like '1d', '7d', or a number of seconds"
    )
    .default("5d"),
  MAILTRAP_SMTP_HOST: z.string().startsWith("sandbox.smtp"),
  MAILTRAP_SMTP_PORT: z.coerce.number().default(2525),
  MAILTRAP_SMTP_USER: z.string("SMTP user missing"),
  MAILTRAP_SMTP_PASSWORD: z.string("SMTP password required"),
});

type Env = z.infer<typeof envSchema>;

let env: Env;
try {
  env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof ZodError) {
    console.log("Invalid environment variables");
    console.log(JSON.stringify(z.treeifyError(error).errors, null, 2));

    error.issues.forEach((issue) => {
      const path = issue.path.join(".");
      console.log(`${path}: ${issue.message}`);
    });
    process.exit(1);
  }
  throw error;
}

const isDevelopment = () => env.NODE_ENV === "dev";
const isTest = () => env.NODE_ENV === "test";
const isProduction = () => env.NODE_ENV === "production";

export { type Env, env, isDevelopment, isTest, isProduction };
export default env;
