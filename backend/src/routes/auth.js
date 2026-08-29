import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const referralCodeFor = (name) => `${name.replace(/[^a-z0-9]/gi, "").slice(0, 5).toUpperCase()}${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

const makeToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 12);
    let referralCode = referralCodeFor(name);
    while (await User.exists({ referralCode })) referralCode = referralCodeFor(name);
    const referral = String(req.body.referralCode || "").trim().toUpperCase();
    const referrer = referral ? await User.findOne({ referralCode: referral }) : null;
    const user = await User.create({
      name, email: email.toLowerCase(), password: hashed,
      referralCode, referredBy: referrer?._id || null, loyaltyPoints: referrer ? 100 : 0
    });
    if (referrer) { referrer.loyaltyPoints += 100; await referrer.save(); }

    res.status(201).json({
      token: makeToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });

    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.referralCode) { user.referralCode = referralCodeFor(user.name); await user.save(); }

    res.json({
      token: makeToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/me", protect, (req, res) => res.json({ user: req.user }));

export default router;
