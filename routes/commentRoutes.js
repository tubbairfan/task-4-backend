import express from "express";
import {
  addComment,
  getCommentsByPost,
  deleteComment,
} from "../controllers/commentController.js";
import {protect} from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/addcomment", protect, addComment);
router.get("/:postId", getCommentsByPost);
router.delete("/:id", protect, deleteComment);

export default router;
