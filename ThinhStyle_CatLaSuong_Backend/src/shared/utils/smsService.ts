interface OtpEntry {
  otp: string;
  expiresAt: number;
  createdAt: number;
  action: string;
}

const otpStore = new Map<string, OtpEntry>();

export const smsService = {
  async generateAndSend(phone: string, action: string): Promise<string> {
    // Tạo mã OTP 6 số ngẫu nhiên
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const now = Date.now();
    const expiresAt = now + 5 * 60 * 1000; // Hết hạn sau 5 phút

    otpStore.set(phone, { otp, expiresAt, createdAt: now, action });

    // HIỂN THỊ TRÊN CONSOLE ĐỂ COPY TEST
    console.log("\n" + "=".repeat(40));
    console.log(`[AUTH SERVICE - TEST MODE]`);
    console.log(`Đang gửi mã cho: ${phone}`);
    console.log(`Hành động: ${action.toUpperCase()}`);
    console.log(`MÃ OTP CỦA BẠN LÀ: ${otp}`);
    console.log("=".repeat(40) + "\n");

    return otp;
  },

  getLatest(phone: string, action: string): OtpEntry | undefined {
    const entry = otpStore.get(phone);
    return entry && entry.action === action ? entry : undefined;
  },

  verify(phone: string, inputOtp: string, expectedAction: string): boolean {
    const entry = otpStore.get(phone);
    if (!entry || entry.action !== expectedAction) return false;

    if (Date.now() > entry.expiresAt) {
      otpStore.delete(phone);
      return false;
    }

    const isValid = entry.otp === inputOtp;
    if (isValid) otpStore.delete(phone);
    return isValid;
  },
};

export const otpStoreService = smsService;
