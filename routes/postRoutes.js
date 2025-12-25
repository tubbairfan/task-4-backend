import express from "express";
import {createPost,getPosts, getPostById, updatePost, deletePost,} from "../controllers/postController.js";
import { protect } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/upload.js"; 
const router = express.Router();
router.post("/createpost", protect,upload.single("profileImage"), createPost);
router.get("/getpost", getPosts);
router.get("/:id", getPostById);
router.put("/:id", protect, updatePost);
router.delete("/:id", protect, deletePost);

export default router;
