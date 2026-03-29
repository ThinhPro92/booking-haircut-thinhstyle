import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { BookingModel } from "../../../infrastructure/database/models/Booking.model";
import dayjs from "../../../shared/configs/dayjs";

interface GetChartDataDependencies {
  bookingRepo: IBookingRepository;
}

export class GetChartDataUseCase {
  constructor(private deps: GetChartDataDependencies) {}

  async execute(): Promise<{
    dailyBookings: { date: string; count: number }[];
    monthlyRevenue: { month: string; revenue: number }[];
  }> {
    const now = dayjs();

    const dailyRaw = await BookingModel.aggregate([
      {
        $match: {
          created_at: { $gte: now.subtract(30, "day").startOf("day").toDate() },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$created_at" } },
          count: { $sum: 1 },
        },
      },
      { $project: { date: "$_id", count: 1, _id: 0 } },
    ]);

    const dailyMap = new Map(dailyRaw.map((item) => [item.date, item.count]));
    const dailyBookings = [];

    for (let i = 29; i >= 0; i--) {
      const dateStr = now.subtract(i, "day").format("YYYY-MM-DD");
      dailyBookings.push({
        date: dateStr,
        count: dailyMap.get(dateStr) || 0,
      });
    }

    const monthlyRevenuePromises = Array.from({ length: 12 }).map(
      async (_, i) => {
        const targetMonth = now.subtract(i, "month");
        const monthStart = targetMonth.startOf("month").toDate();
        const monthEnd = targetMonth.endOf("month").toDate();

        const revenue = await this.deps.bookingRepo.getRevenueByPeriod(
          monthStart,
          monthEnd,
        );

        return {
          month: targetMonth.format("YYYY-MM"),
          revenue: revenue || 0,
        };
      },
    );

    const monthlyRevenueRaw = await Promise.all(monthlyRevenuePromises);

    return {
      dailyBookings,
      monthlyRevenue: monthlyRevenueRaw.reverse(), // Cũ đến mới
    };
  }
}
