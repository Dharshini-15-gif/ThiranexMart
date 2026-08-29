import express from "express";
import Product from "../models/Product.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { search = "", category = "", sort = "newest", featured } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (featured === "true") filter.featured = true;

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
        { category: { $regex: search.trim(), $options: "i" } }
      ];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
      rating: { rating: -1 }
    };

    const products = await Product.find(filter).sort(sortMap[sort] || sortMap.newest);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/recommended", protect, async (req, res) => {
  const User = (await import("../models/User.js")).default;
  const Order = (await import("../models/Order.js")).default;
  const orders = await Order.find({ user: req.user._id }).limit(10).lean();
  const categories = [...new Set(orders.flatMap(o => o.items.map(i => i.product)).map(String))];
  const user = await User.findById(req.user._id).populate("wishlist").lean();
  const wishCategories = (user?.wishlist || []).map(p => p.category);
  const ids = orders.flatMap(o => o.items.map(i => i.product));
  const products = await Product.find({
    _id: { $nin: ids },
    ...(wishCategories.length ? { category: { $in: wishCategories } } : {})
  }).sort({ featured: -1, rating: -1 }).limit(8);
  res.json(products);
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch {
    res.status(400).json({ message: "Invalid product id" });
  }
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
