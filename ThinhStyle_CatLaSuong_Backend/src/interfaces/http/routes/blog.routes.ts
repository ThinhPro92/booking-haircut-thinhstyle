import { Router } from "express";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { restrictTo } from "../middlewares/role.middleware";
import { blogController, upload } from "../controllers/blog.controller";

const router = Router();

router.get("/", blogController.getPublicBlogs);
router.get("/:id", blogController.getBlogDetail);
router.get(
  "/admin/all",
  authenticateJWT,
  restrictTo("admin"),
  blogController.getAllBlogs,
);
router.post(
  "/",
  authenticateJWT,
  restrictTo("admin"),
  upload.single("coverImage"),
  blogController.createBlog,
);

router.put(
  "/:id",
  authenticateJWT,
  restrictTo("admin"),
  upload.single("coverImage"),
  blogController.updateBlog,
);

router.patch(
  "/:id/toggle",
  authenticateJWT,
  restrictTo("admin"),
  blogController.toggleActive,
);
router.delete(
  "/:id",
  authenticateJWT,
  restrictTo("admin"),
  blogController.deleteBlog,
);
export default router;
