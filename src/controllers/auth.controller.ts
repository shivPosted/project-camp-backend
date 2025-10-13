import bcrypt from "bcrypt";
import type {
  LoginUsrBodySchema,
  RegisterUserBodySchema,
} from "../@types/reqSchema.ts";
import User from "../models/users.model.ts";
import ApiError from "../utils/apiError.ts";
import asyncHandler from "../utils/asyncHandler.ts";
import env from "../../env.ts";
import { emailVerificationMailgenContent, sendMail } from "../utils/mail.ts";
import ApiResponse from "../utils/apiResponse.ts";
import { type ObjectIdSchemaDefinition } from "mongoose";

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
        userName,
        `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unhasedToken}` //sending unhased token in verification vs saving hased in db
      )
    );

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
    console.log(isPasswordCorrect);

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

export { registerUser, loginUser, logoutUser };
