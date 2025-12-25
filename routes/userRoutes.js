import express from "express";
import {getUserProfile,updateUserProfile} from "../controllers/userController.js";
import { protect }  from "../middlewares/authMiddleware.js";
import upload from "../middlewares/upload.js"; 
const router = express.Router();

router.get("/getprofile", protect, getUserProfile);
router.put(
  "/updateprofile",
  protect,
  upload.single("profileImage"),
  updateUserProfile
);



export default router;
