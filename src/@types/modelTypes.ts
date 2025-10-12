export interface IUser {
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

export interface IUserMethods {
  generateAccessToken: () => string;
  generateRefreshToken: () => string;
  generateRandomToken: () => {
    hashedToken: string;
    unhasedToken: string;
    tokenExpiry: number;
  };
  isPasswordCorrect: (password: string) => Promise<boolean>;
}
