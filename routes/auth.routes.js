import dotenv from "dotenv";
dotenv.config();
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import userModel from "../models/user.model.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  console.error("JWT_SECRET not found from .env");
  process.exit(1);
}

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !password || !email)
    return res.status(400).json({
      message: "Name, email and password are required",
    });
  const userExist = await userModel.findOne({ email });
  if (userExist)
    return res
      .status(400)
      .json({ message: "User with this email already exists" });
  let passwordHash = await bcrypt.hash(password, 10);
  let user = await userModel.create({
    name,
    email,
    password: passwordHash,
  });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, {
    expiresIn: "1d",
  });
  res.json({
    message: "User registrated successfully",
    user,
    token,
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email and password are required" });
  const user = await userModel.findOne({ email });
  if (!user)
    return res.status(404).json({ message: "User with this email not found" });
  const isOk = await bcrypt.compare(password, user.password);
  if (!isOk)
    return res.status(400).json({ message: "Email or password incorrect" });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, {
    expiresIn: "1d",
  });

  res.json({ message: "Login successfull", user, token });
});


export default router;
