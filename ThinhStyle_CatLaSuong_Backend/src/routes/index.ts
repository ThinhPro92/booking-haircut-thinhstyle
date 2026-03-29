import { Router } from "express";
import { UserRepository } from "../infrastructure/repositories/UserRepository";
import authRoutes from "../interfaces/http/routes/auth.routes";
import serviceRoutes from "../interfaces/http/routes/service.routes";
import bookingRoutes from "../interfaces/http/routes/booking.routes";
import adminRoutes from "../interfaces/http/routes/admin.routes";
import reviewRoutes from "../interfaces/http/routes/review.routes";
import blogRoutes from "../interfaces/http/routes/blog.routes";
import publicRoutes from "../interfaces/http/routes/public.routes";
import staffRoutes from "../interfaces/http/routes/staff.routes";

const router = Router();
const userRepo = new UserRepository();

// Mount các module routes
router.use("/auth", authRoutes);
router.use("/services", serviceRoutes);
router.use("/bookings", bookingRoutes);
router.use("/admin", adminRoutes);
router.use("/staffs", staffRoutes);
router.use("/reviews", reviewRoutes);
router.use("/blogs", blogRoutes);
router.use("/public", publicRoutes);

// Tìm user theo phone
router.get("/test-find-by-phone/:phone", async (req, res) => {
  try {
    const user = await userRepo.findByPhone(req.params.phone);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Không trả password
    const { password, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
