import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { ParsedQs } from "qs";

//NOTE: typescript will automatically infer the return type of function and there is no need to explicitly give the types for request, response and next;

export function asyncHandler<
  P = unknown,
  ResBody = unknown,
  ReqBody = unknown,
  ReqQuery = ParsedQs,
  Locals extends Record<string, unknown> = Record<string, unknown>,
>(
  fn: (
    req: Request<P, ResBody, ReqBody, ReqQuery, Locals>,
    res: Response<ResBody, Locals>,
    next: NextFunction
  ) => Promise<unknown> | unknown
): RequestHandler<P, ResBody, ReqBody, ReqQuery, Locals> {
  return (req, res, next) => {
    return Promise.resolve(fn(req, res, next)).catch((err) => next(err));
  };
}

export default asyncHandler;
