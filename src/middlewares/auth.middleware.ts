import type { Request } from "express";
import asyncHandler from "../utils/asyncHandler.ts";
import ApiError from "../utils/apiError.ts";
import jwt, { type JwtPayload } from "jsonwebtoken";
import env from "../../env.ts";
import User from "../models/users.model.ts";

interface DecodedToken extends jwt.JwtPayload {
  _id: string;
  email: string;
  userName: string;
}

interface AuthenticatedRequest extends Request {
  user?: DecodedToken;
}

//TODO: authenticated request is not passing type safety 😔😔

export const authMiddleware = asyncHandler<any, any, AuthenticatedRequest>(
  async (req, res, next) => {
    const recievedToken =
      req.cookies?.accessToken || req.header("Authorization")?.split(" ")?.[1];

    if (!recievedToken) throw new ApiError("Token not provided", 400);

    const decodedToken = jwt.verify(
      recievedToken,
      env.ACCESS_TOKEN_SECRET
    ) as DecodedToken;

    if (!decodedToken) throw new ApiError("Invalid token access denied", 400);

    const user = await User.findById(decodedToken._id).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );
    if (!user) throw new ApiError("Invalid token access denied", 400);

    //adding user field to body
    req.user = user;
    next();
  }
);
