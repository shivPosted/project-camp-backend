import type { RequestHandler } from "express";

//NOTE: typescript will automatically infer the return type of function and there is no need to explicitly give the types for request, response and next;

function asyncHandler<T extends RequestHandler>(fn: T): T {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch((err) => next(err));
  } as T;
}

export default asyncHandler;
