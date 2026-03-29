import dotenv from "dotenv";

dotenv.config();

// Sử dụng toán tử "||" để gán giá trị mặc định hoặc ép kiểu
export const HOST = process.env.HOST || "localhost";
export const PORT = process.env.PORT || "5000";
export const DB_URI = process.env.DB_URI || "";
export const JWT_SECRET = process.env.JWT_SECRET as string;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "";
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || "";
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || "";

if (!JWT_SECRET) {
  throw new Error("Missing JWT_SECRET in environment variables");
}
if (!DB_URI) {
  console.warn("Warning: DB_URI is not defined in .env");
}

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.warn("Warning: Cloudinary config is missing!");
}
