import User from "../../../task-4/backend/models/User.js";
import jwt from "jsonwebtoken";
import generateToken from "../utils/generateToken.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

console.log("Email User:", process.env.EMAIL_USER);
console.log("Email Pass:", process.env.EMAIL_PASS);

export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      if (existingUser.isVerified) {
        if (existingUser.email === email)
          return res.status(400).json({ message: "Email already taken" });
        if (existingUser.username === username)
          return res.status(400).json({ message: "Username already taken" });
      } else {
        existingUser.username = username; 
        existingUser.password = password; 
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        existingUser.otp = otp;
        existingUser.otpExpires = Date.now() + 2 * 60 * 1000; 
        await existingUser.save();
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: email,
          subject: "Your Verification OTP",
          html: `<h2>Hello ${username}</h2>
                 <p>Your OTP for email verification is:</p>
                 <h1>${otp}</h1>`,
        });

        return res.status(200).json({
          message: "You are already registered but not verified. New OTP sent!",
          email,
        });
      }
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const user = new User({
      username,
      email,
      password,
      isVerified: false,
      otp,
      otpExpires: Date.now() + 2 * 60 * 1000, 
    });

    await user.save();
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your Verification OTP",
      html: `<h2>Hello ${username}</h2>
             <p>Your OTP for email verification is:</p>
             <h1>${otp}</h1>`,
    });

    res.status(200).json({ message: "OTP sent to your email!", email });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user)
    return res.status(400).json({ message: "Invalid Email or password" });

  if (!user.isVerified)
    return res.status(401).json({ message: "Please verify your email first" });

  if (user && (await user.matchPassword(password))) {
    const token = generateToken(user._id, user.role);

    res.status(200).json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage
      },
      token,
    });
  } else {
    res.status(400).json({ message: "Invalid Email or password" });
  }
};
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.otp !== otp)
      return res.status(400).json({ message: "Invalid OTP" });

    if (user.otpExpires < Date.now())
      return res.status(400).json({ message: "OTP expired" });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    res.json({ message: "Email verified successfully!" });
  } catch (err) {
    res.status(400).json({ message: "Verification failed" });
  }
};
export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "User already verified" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString(); 
    user.otp = otp;
    user.otpExpires = Date.now() + 1 * 60 * 1000; 
    await user.save();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your New OTP",
      html: `<h2>Hello ${user.username}</h2>
             <p>Your new OTP is:</p>
             <h1>${otp}</h1>`,
    });

    res.json({ message: "New OTP sent to your email!" });
  } catch (err) {
    res.status(500).json({ message: "Failed to resend OTP" });
  }
};
