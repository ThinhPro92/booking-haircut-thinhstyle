import { Request, Response, NextFunction } from "express";
import { GetAllStaffsUseCase } from "../../../domain/use-cases/staff/GetAllStaffs";
import { StaffRepository } from "../../../infrastructure/repositories/StaffRepository";

const staffRepo = new StaffRepository();
const getAllStaffsUseCase = new GetAllStaffsUseCase(staffRepo);

export const staffController = {
  getPublicStaffs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const staffs = await getAllStaffsUseCase.execute();
      res.json({
        success: true,
        data: staffs,
      });
    } catch (err) {
      next(err);
    }
  },
};
