import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import env from "../../env.ts";

const saltRouds = env.SALT_ROUDS;

const userSchema = new Schema(
  {
    userName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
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
    forgotPasswordToken: {
      type: String,
    },
    forgotPasswordExpiry: {
      type: Date,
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

  this.password = await bcrypt.hash(this.password, saltRouds);
  next();
});

//adding method for checking if the password is correct during login
userSchema.methods.isPasswordCorrect = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
