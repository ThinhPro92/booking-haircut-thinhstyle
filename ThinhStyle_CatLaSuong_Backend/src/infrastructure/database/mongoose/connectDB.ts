import mongoose from "mongoose";
import { DB_URI } from "../../../shared/configs/dotenvConfig";

export default async function connectDB() {
  try {
    if (!DB_URI) throw new Error("Missing DB_URI");
    await mongoose.connect(DB_URI);
    console.log("Connected database successfully!");
  } catch (err) {
    console.error("Connect database failed!", err);
    process.exit(1);
  }
}
