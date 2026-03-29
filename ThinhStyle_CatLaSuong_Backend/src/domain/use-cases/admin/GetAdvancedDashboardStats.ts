import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import dayjs from "../../../shared/configs/dayjs";

interface GetAdvancedDashboardStatsDependencies {
  bookingRepo: IBookingRepository;
}

export class GetAdvancedDashboardStatsUseCase {
  constructor(private deps: GetAdvancedDashboardStatsDependencies) {}

  async execute(): Promise<{
    dailyBookings: { date: string; count: number }[];
    monthlyRevenue: { month: string; revenue: number }[];
  }> {
    const now = dayjs();

    const thirtyDaysAgo = now.subtract(30, "day").startOf("day").toDate();
    const recentBookings = await this.deps.bookingRepo.findByPeriod(
      thirtyDaysAgo,
      now.toDate(),
    );

    const dailyMap: Record<string, number> = {};
    recentBookings.forEach((b) => {
      const dateStr = dayjs(b.startTime).format("YYYY-MM-DD");
      dailyMap[dateStr] = (dailyMap[dateStr] || 0) + 1;
    });

    const dailyResult = Object.keys(dailyMap)
      .sort()
      .map((date) => ({
        date,
        count: dailyMap[date],
      }));

    const monthlyRevenue = [];
    for (let i = 0; i < 12; i++) {
      const targetMonth = now.subtract(i, "month");
      const monthStart = targetMonth.startOf("month").toDate();
      const monthEnd = targetMonth.endOf("month").toDate();

      const revenue = await this.deps.bookingRepo.getRevenueByPeriod(
        monthStart,
        monthEnd,
      );

      monthlyRevenue.push({
        month: targetMonth.format("YYYY-MM"),
        revenue: revenue || 0,
      });
    }

    return {
      dailyBookings: dailyResult,
      monthlyRevenue: monthlyRevenue.reverse(),
    };
  }
}
