import { Router } from "express";
import { staffController } from "../controllers/staff.controller";

const router = Router();

/**
 * @swagger
 * /staffs:
 * get:
 * summary: Lấy danh sách thợ cho khách hàng chọn
 * tags: [Staff]
 */
router.get("/", staffController.getPublicStaffs);

export default router;
