import { Router } from "express";
import { publicController } from "../controllers/public.controller";

const router = Router();

/**
 * @swagger
 * /public/home:
 *   get:
 *     summary: Dữ liệu trang chủ public (reviews + blogs + services/categories)
 *     tags: [Public]
 *     responses:
 *       200:
 *         description: Dữ liệu trang chủ
 */
router.get("/home", publicController.getHomeData);

export default router;
