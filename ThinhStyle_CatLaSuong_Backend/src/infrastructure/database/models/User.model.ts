import { Schema, model } from "mongoose";

export interface IUserDocument extends Document {
  name: string;
  phone?: string;
  email?: string;
  password: string;
  role: "customer" | "staff" | "admin";
  violation_count: number;
  is_active: boolean;
  blacklist_reason: string | null;
  must_change_password: boolean;
  created_at: Date;
  updated_at: Date;
}

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, unique: true, sparse: true },
    email: { type: String, unique: true, sparse: true },
    password: { type: String, required: true },
    avatar: { type: String, default: "" },
    role: {
      type: String,
      enum: ["customer", "staff", "admin"],
      required: true,
    },
    violation_count: { type: Number, default: 0 },
    is_active: { type: Boolean, default: true },
    blacklist_reason: { type: String, default: null },
    must_change_password: { type: Boolean, default: false },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

export const UserModel = model("User", userSchema);
