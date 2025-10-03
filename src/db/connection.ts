import mongoose from "mongoose";
import env from "../../env.ts";

async function dbConnection() {
  try {
    const connection = await mongoose.connect(
      `${env.MONGODB_URI}/${env.MONGODB_NAME}`
    );
    console.log("MongoDB connected ✅");
    return connection;
  } catch (error) {
    console.error("Connection to db failed", error);
    process.exit(1);
  }
}

export default dbConnection;
