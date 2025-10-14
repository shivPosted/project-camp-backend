import type { RequestHandler } from "express";

import { ZodError, ZodType } from "zod";

function validateSchema<T extends ZodType>(
  schema: T,
  target: "body" | "query" | "params" = "body"
): RequestHandler {
  return function (req, res, next) {
    try {
      const validatedData = schema.parse(req[target]);
      req[target] = validatedData;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        //if zod validation failed
        return res.status(400).json({
          message: "Validation Failed",
          details: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
      }
      next(error);
    }
  };
}
export default validateSchema;
