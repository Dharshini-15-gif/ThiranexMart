import express from "express";
import User from "../models/User.js";
import Product from "../models/Product.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const codeFor = (name) => `${name.replace(/[^a-z0-9]/gi, "").slice(0, 5).toUpperCase()}${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist");
  res.json({ name: user.name, email: user.email, role: user.role, loyaltyPoints: user.loyaltyPoints, referralCode: user.referralCode, wishlist: user.wishlist });
});

router.post("/wishlist/:productId", protect, async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: "Product not found" });
  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some(id => id.toString() === product._id.toString());
  user.wishlist = exists ? user.wishlist.filter(id => id.toString() !== product._id.toString()) : [...user.wishlist, product._id];
  await user.save();
  res.json({ wishlisted: !exists, wishlist: user.wishlist });
});

router.post("/referral", protect, async (req, res) => {
  const code = String(req.body.code || "").trim().toUpperCase();
  if (!code) return res.status(400).json({ message: "Referral code is required" });
  const me = await User.findById(req.user._id);
  if (me.referredBy) return res.status(400).json({ message: "Referral already applied" });
  const referrer = await User.findOne({ referralCode: code });
  if (!referrer || referrer._id.toString() === me._id.toString()) return res.status(400).json({ message: "Invalid referral code" });
  me.referredBy = referrer._id;
  me.loyaltyPoints += 100;
  referrer.loyaltyPoints += 100;
  await me.save(); await referrer.save();
  res.json({ message: "Referral applied. Both accounts received 100 points.", loyaltyPoints: me.loyaltyPoints });
});

export default router;
