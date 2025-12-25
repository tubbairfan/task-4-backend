import express from "express";
import { getAllUsers,deleteUser,getAllPosts,deletePost, getDashboardStats,} from "../controllers/adminController.js";
import { protect} from "../middlewares/authMiddleware.js";
import   adminOnly from "../middlewares/roleMiddleware.js";
const router = express.Router();
router.get("/users", protect, adminOnly, getAllUsers);
router.delete("/users/:id", protect, adminOnly, deleteUser);
router.get("/posts", protect, adminOnly, getAllPosts);
router.delete("/posts/:id", protect, adminOnly, deletePost);
router.get("/stats", protect, adminOnly, getDashboardStats);

export default router;
