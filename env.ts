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
