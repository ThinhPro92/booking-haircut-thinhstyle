import cron from "node-cron";
import { BookingModel } from "../infrastructure/database/models/Booking.model";
import { UserModel } from "../infrastructure/database/models/User.model";

export const startAutoTaskJob = () => {
  cron.schedule("*/30 * * * *", async () => {
    console.log(" [System Job] Running scheduled tasks...");
    const now = new Date();

    try {
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      await BookingModel.updateMany(
        {
          status: "confirmed",
          total_end_time: { $lt: oneHourAgo } as any,
        } as any,
        { $set: { status: "completed" } },
      );

      const autoBanned = await UserModel.updateMany(
        {
          role: "customer",
          isActive: true,
          violation_count: { $gte: 3 } as any,
        } as any,
        {
          $set: {
            isActive: false,
            blacklist_reason:
              "Hệ thống tự động khóa do đạt ngưỡng vi phạm (>= 3 lần)",
          },
        },
      );

      if (autoBanned.modifiedCount > 0) {
        console.log(` Auto-banned ${autoBanned.modifiedCount} users.`);
      }
    } catch (error) {
      console.error(" [System Job] Error:", error);
    }
  });
};
