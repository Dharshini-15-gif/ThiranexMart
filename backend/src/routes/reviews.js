import express from "express";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/:productId", protect, async (req, res) => {
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment) return res.status(400).json({ message: "Valid rating and comment are required" });
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: "Product not found" });
  const purchased = await Order.exists({ user: req.user._id, status: "Delivered", "items.product": product._id });
  if (!purchased) return res.status(403).json({ message: "Reviews are available only after a delivered purchase" });
  if (product.reviews.some(r => r.user.toString() === req.user._id.toString())) return res.status(409).json({ message: "You already reviewed this product" });
  product.reviews.push({ user: req.user._id, userName: req.user.name, rating, comment, verifiedPurchase: true });
  product.rating = product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length;
  await product.save();
  res.status(201).json(product);
});

export default router;
