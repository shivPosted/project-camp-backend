import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import type {
  ChangePasswordBodySchmea,
  ForgotPasswordBodySchema,
  LoginUsrBodySchema,
  ParamsVerifyEmail,
  RegisterUserBodySchema,
  ResetPasswordBodySchema,
} from "../@types/reqSchema.ts";
import User from "../models/users.model.ts";
import ApiError from "../utils/apiError.ts";
import asyncHandler from "../utils/asyncHandler.ts";
import env from "../../env.ts";
import {
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
  sendMail,
} from "../utils/mail.ts";
import ApiResponse from "../utils/apiResponse.ts";
import { type ObjectIdSchemaDefinition } from "mongoose";
import type { GenerateAndSendMailObj } from "../@types/controller.types.ts";

const cookiesOptions = {
  httpOnly: true,
  secure: true,
};

const generateAccessAndRefreshToken = async (
  userId: ObjectIdSchemaDefinition
) => {
  try {
    const user = await User.findById(userId);

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = await bcrypt.hash(refreshToken, env.SALT_ROUDS); //NOTE: hashing the refresh token before saving
    //don't want to validate the previous fileds;
    await user.save({ validateBeforeSave: false });
    return { refreshToken, accessToken };
  } catch (error) {
    throw new ApiError("Could not create access token", 500);
  }
};

const generateAndSendMail = async ({
  userId,
  email,
  protocol,
  host,
}: GenerateAndSendMailObj) => {
  try {
    const user = await User.findById(userId);
    const { hashedToken, unhasedToken, tokenExpiry } =
      user.generateRandomToken();

    user.emailVerificationToken = hashedToken; //saving hased token in db
    user.emailVerificationExpiry = tokenExpiry;

    await user.save({ validateBeforeSave: false });

    await sendMail(
      {
        to: email,
        subject: "Please verfiy your email",
      },
      emailVerificationMailgenContent(
        user.userName,
        `${protocol}://${host}/api/v1/auth/verify-email/${unhasedToken}` //sending unhased token in verification vs saving hased in db
      )
    );
  } catch (error) {
    throw new ApiError("Could not send verification email", 500);
  }
};

const registerUser = asyncHandler<any, any, RegisterUserBodySchema>(
  async (req, res) => {
    const { email, userName, password } = req.body;

    //checking if user already exists;

    const userExists = await User.findOne({ userName });

    if (userExists) {
      throw new ApiError("User already exists", 409);
    }

    const user = await User.create({
      userName,
      email,
      password,
      isEmailVerified: false,
    });

    if (!user) throw new ApiError("Could not create user", 500);

    await generateAndSendMail({
      userId: user._id,
      email,
      protocol: req.protocol,
      host: req.get("host"),
    });

    const createdUser = await User.findById(user._id).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    if (!createdUser) {
      throw new ApiError("Something went wrong creating user", 500);
    }

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          "User created successfully and verifcation email sent on the email",
          { user: createdUser }
        )
      );
  }
);

const loginUser = asyncHandler<any, any, LoginUsrBodySchema>(
  async (req, res) => {
    const { userName, password } = req.body;
    const user = await User.findOne({
      userName,
    });

    //checking if user exists
    if (!user) throw new ApiError("User does not exist", 404);

    const isPasswordCorrect = await user.isPasswordCorrect(password);

    if (!isPasswordCorrect)
      throw new ApiError("Incorrect username or password", 400);

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );

    const loggedInUser = await User.findById(user._id).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    if (!loggedInUser) {
      throw new ApiError("Could not log in user", 500);
    }

    return res
      .status(200)
      .cookie("accessToken", accessToken, cookiesOptions)
      .cookie("refreshToken", refreshToken, cookiesOptions)
      .json(
        new ApiResponse(200, "User logged in successfully", {
          user: loggedInUser,
        })
      );
  }
);

const logoutUser = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        refreshToken: "",
      },
    },
    {
      new: true, //getting updated value
    }
  );

  return res
    .status(200)
    .clearCookie("accessToken")
    .clearCookie("refreshToken")
    .json(new ApiResponse(200, "User logged out successfully"));
});

const verifyEmail = asyncHandler<ParamsVerifyEmail>(async (req, res) => {
  const { verifyingToken } = req.params;

  //as the recieved token was planned to be unhased , hasing it to check if it matching with saved hased version
  const hashedToken = crypto
    .createHash("sha256")
    .update(verifyingToken)
    .digest("hex");
  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: Date.now() }, //verifying for time expiry of token stored in db
  });
  if (!user)
    throw new ApiError("Token verification failed, User not found", 404);

  if (user.isEmailVerified)
    return res.status(200).json(new ApiResponse(200, "User already verified"));

  //setting verification to true
  user.isEmailVerified = true;
  user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(200, "Email verified successfully", {
      isEmailVerified: true,
    })
  );
});

const resendVerificationMail = asyncHandler(async (req, res) => {
  const mailOptions: GenerateAndSendMailObj = {
    host: req.get("host"),
    protocol: req.protocol,
    userId: req.user._id,
    email: req.user.email,
  };
  await generateAndSendMail(mailOptions);

  return res
    .status(200)
    .json(new ApiResponse(200, "verification email sent successfully"));
});

const refreshToken = asyncHandler(async (req, res) => {
  const recievedToken =
    req.body.refreshToken ||
    req.cookies.refreshToken ||
    req.header("Authorization")?.split(" ")?.[1];

  if (!recievedToken)
    throw new ApiError("No token recieved, verification failed", 400);

  const decodedToken = jwt.verify(recievedToken, env.REFRESH_TOKEN_SECRET);

  if (!decodedToken) throw new ApiError("Invlalid token", 400);

  const user = await User.findById(decodedToken._id);

  const tokenVerified = user?.refreshToken === recievedToken;
  if (!tokenVerified) throw new ApiError("Invlalid token", 400);

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookiesOptions)
    .cookie("accessToken", accessToken, cookiesOptions)
    .json(
      new ApiResponse(200, "Token refreshed", {
        accessToken,
        refreshToken,
      })
    );
});

//password related controllers
const forgotPasswordRequest = asyncHandler<any, any, ForgotPasswordBodySchema>(
  async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      throw new ApiError("The email is not registered", 404);
    }

    const { hashedToken, unhasedToken, tokenExpiry } =
      user.generateRandomToken();

    user.forgotPasswordToken = hashedToken;
    user.forgotPasswordExpiry = tokenExpiry;
    await user.save({ validateBeforeSave: false });

    await sendMail(
      {
        to: email,
        subject: "Change password request",
      },
      forgotPasswordMailgenContent(
        `${req.protocol}://${req.get("host")}/api/v1/auth/forgotPasswordRequest/${unhasedToken}`
      )
    );

    return res
      .status(200)
      .json(new ApiError("reset link has been sent to your mail id", 200));
  }
);

const resetForgotPassword = asyncHandler<
  ParamsVerifyEmail,
  any,
  ResetPasswordBodySchema
>(async (req, res) => {
  const { verifyingToken } = req.params;
  const { newPassword } = req.body;

  const hashedToken = crypto
    .createHash("sha256")
    .update(verifyingToken)
    .digest("hex");

  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordExpiry: { $gt: Date.now() },
  });
  if (!user) throw new ApiError("Invalid or expired token", 404);

  user.password = newPassword;
  user.forgotPasswordExpiry = undefined;
  user.forgotPasswordToken = undefined;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, "Password successfully changed"));
});

const changePassword = asyncHandler<any, any, ChangePasswordBodySchmea>(
  async (req, res) => {
    const { newPassword, oldPassword } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) throw new ApiError("Invalid token provided", 400);

    const isPasswordValid = await user.isPasswordCorrect(oldPassword);

    if (!isPasswordValid) throw new ApiError("Invalid password provided", 400);

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    return res
      .status(200)
      .json(new ApiResponse(200, "Password updated successfully"));
  }
);
export {
  registerUser,
  loginUser,
  logoutUser,
  verifyEmail,
  resendVerificationMail,
  refreshToken,
  forgotPasswordRequest,
  resetForgotPassword,
  changePassword,
};
