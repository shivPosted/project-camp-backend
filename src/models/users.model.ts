import mongoose, { Model, Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import env from "../../env.ts";

interface IUser {
  userName: string;
  email: string;
  avatar: {
    url: string;
    publicID: string;
    localPath: string;
  };
  fullName: string;
  password: string;
  refreshToken: string;
  isEmailVerified: boolean;
  emailVerificationToken: string;
  emailVerificationExpiry: number;
  forgotPasswordToken: string;
  forgotPasswordExpiry: number;
}

interface IUserMethods {
  generateAccessToken: () => string;
  generateRefreshToken: () => string;
  generateRandomToken: () => {
    hashedToken: string;
    unhasedToken: string;
    tokenExpiry: number;
  };
}

type UserModel = Model<IUser, {}, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    userName: {
      type: String,
      required: true,
      index: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    avatar: {
      type: {
        url: String,
        publicID: String,
        localPath: String,
      },
      default: {
        url: "https://placehold.co/200x200",
        publicID: "",
        localPath: "",
      },
    },
    fullName: {
      type: String,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
    },
    emailVerificationExpiry: {
      type: Number, //time in ms
    },
    forgotPasswordToken: {
      type: String,
    },
    forgotPasswordExpiry: {
      type: Number, //time in ms
    },
    refreshToken: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

//adding pre hook for save to encrypt password if new or modified
userSchema.pre("save", async function (next) {
  if (!this.isModified(this.password)) next(); //return immediately if password is not modified or if another fields are getting modified

  this.password = await bcrypt.hash(this.password, env.SALT_ROUDS);
  next();
});

//adding method for checking if the password is correct during login
userSchema.methods.isPasswordCorrect = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

//generating access and refresh tokens

userSchema.methods.generateAccessToken = function (): string {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      userName: this.userName,
    },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: env.ACCESS_TOKEN_EXPIRY,
    }
  );
};

userSchema.methods.generateRefreshToken = function (): string {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      userName: this.userName,
    },
    env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: env.REFRESH_TOKEN_EXPIRY,
    }
  );
};

userSchema.methods.generateRandomToken = function () {
  const unhasedToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(unhasedToken)
    .digest("hex");
  const tokenExpiry = Date.now() + 15 * 1000 * 60;

  return { unhasedToken, hashedToken, tokenExpiry };
};
const User = mongoose.model<IUser, UserModel>("User", userSchema);

export default User;
