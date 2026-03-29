import { create } from "zustand";
import { persist } from "zustand/middleware";
import { axiosInstance } from "@/lib/axios";
import type { AuthResponse, User } from "@/types";
import type { AxiosError } from "axios";
import { toast } from "sonner";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isChecking: boolean;
  isLoading: boolean;

  sendOtp: (
    phone: string,
    action: "register" | "login" | "reset_password",
  ) => Promise<void>;

  verifyOtp: (payload: {
    phone: string;
    otp: string;
    action: string;
    name?: string;
    email?: string;
    password?: string;
  }) => Promise<void>;

  login: (identifier: string, password: string) => Promise<void>;

  // Hàm mới cho Staff/Admin đổi mật khẩu lần đầu
  updateFirstPassword: (newPassword: string) => Promise<void>;

  checkAuth: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isChecking: true,
      isLoading: false,

      sendOtp: async (phone, action) => {
        set({ isLoading: true });
        try {
          await axiosInstance.post("/auth/send-otp", { phone, action });
        } finally {
          set({ isLoading: false });
        }
      },

      verifyOtp: async (payload) => {
        set({ isLoading: true });
        try {
          const res = await axiosInstance.post<AuthResponse>(
            "/auth/verify-otp",
            payload,
          );
          if (payload.action === "reset_password") return;

          const { token, user } = res.data;
          localStorage.setItem("token", token);
          set({ user, isAuthenticated: true });
        } finally {
          set({ isLoading: false });
        }
      },

      login: async (identifier, password) => {
        set({ isLoading: true });
        try {
          const res = await axiosInstance.post<AuthResponse>(
            "/auth/login-password",
            { identifier, password },
          );
          const { token, user } = res.data;
          localStorage.setItem("token", token);
          set({ user, isAuthenticated: true });
        } finally {
          set({ isLoading: false });
        }
      },

      updateFirstPassword: async (newPassword) => {
        set({ isLoading: true });
        try {
          await axiosInstance.post("/auth/change-password", {
            oldPassword: "123456", // Backend thường check pass cũ để bảo mật
            newPassword,
            confirmPassword: newPassword, // Thêm cái này để pass qua Validation của DTO
          });

          set((state) => ({
            user: state.user
              ? { ...state.user, mustChangePassword: false }
              : null,
          }));
          toast.success("Đổi mật khẩu thành công!");
        } finally {
          set({ isLoading: false });
        }
      },

      checkAuth: async () => {
        const token = localStorage.getItem("token");
        if (!token) {
          set({ user: null, isAuthenticated: false, isChecking: false });
          return;
        }
        try {
          const res = await axiosInstance.get("/auth/me");
          set({
            user: res.data.user,
            isAuthenticated: true,
            isChecking: false,
          });
        } catch (err) {
          const error = err as AxiosError;
          if (error.response?.status === 401) {
            localStorage.removeItem("token");
            set({ user: null, isAuthenticated: false });
          }
          set({ isChecking: false });
        }
      },

      logout: () => {
        localStorage.removeItem("token");
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    },
  ),
);
