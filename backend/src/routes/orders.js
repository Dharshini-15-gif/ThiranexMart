import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = express.Router();
const allowedStatuses = ["Placed", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];
const coupons = {
  WELCOME10: { type: "percent", value: 10, min: 499, max: 250, label: "10% off" },
  SAVE150: { type: "flat", value: 150, min: 999, max: 150, label: "₹150 off" },
  FESTIVE20: { type: "percent", value: 20, min: 1499, max: 400, label: "20% off" }
};

router.get("/coupons", (_req, res) => res.json(Object.entries(coupons).map(([code, c]) => ({ code, ...c }))));

router.post("/validate-coupon", protect, (req, res) => {
  const code = String(req.body.code || "").trim().toUpperCase();
  const subtotal = Number(req.body.subtotal || 0);
  const coupon = coupons[code];
  if (!coupon) return res.status(400).json({ message: "Invalid coupon code" });
  if (subtotal < coupon.min) return res.status(400).json({ message: `Minimum order ₹${coupon.min.toLocaleString("en-IN")} required` });
  const discount = coupon.type === "percent" ? Math.min(Math.round(subtotal * coupon.value / 100), coupon.max) : coupon.value;
  res.json({ code, discount, label: coupon.label });
});

router.post("/", protect, async (req, res) => {
  const { items, shippingAddress, paymentMethod = "COD", couponCode = "", usePoints = 0 } = req.body;
  if (!Array.isArray(items) || !items.length || !shippingAddress) return res.status(400).json({ message: "Cart items and shipping address are required" });
  if (!["COD", "DEMO_CARD"].includes(paymentMethod)) return res.status(400).json({ message: "Unsupported payment method" });

  const session = await Product.startSession();
  try {
    session.startTransaction();
    const orderItems = [];
    let subtotal = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      const quantity = Number(item.quantity);
      if (!product) throw new Error("A product in your cart no longer exists");
      if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Invalid quantity");
      if (product.stock < quantity) throw new Error(`${product.name} has only ${product.stock} item(s) left`);
      product.stock -= quantity;
      await product.save({ session });
      orderItems.push({ product: product._id, name: product.name, image: product.image, price: product.price, quantity });
      subtotal += product.price * quantity;
    }

    const code = String(couponCode || "").trim().toUpperCase();
    const coupon = code ? coupons[code] : null;
    if (code && (!coupon || subtotal < coupon.min)) throw new Error("Coupon is invalid or minimum order value is not reached");
    const couponDiscount = coupon ? (coupon.type === "percent" ? Math.min(Math.round(subtotal * coupon.value / 100), coupon.max) : coupon.value) : 0;
    const user = await User.findById(req.user._id).session(session);
    const requestedPoints = Math.max(0, Math.floor(Number(usePoints) || 0));
    const pointsUsed = Math.min(requestedPoints, user.loyaltyPoints, Math.floor(subtotal - couponDiscount));
    const loyaltyDiscount = pointsUsed; // 1 point = ₹1
    const taxableSubtotal = Math.max(0, subtotal - couponDiscount - loyaltyDiscount);
    const shippingFee = taxableSubtotal >= 999 ? 0 : 49;
    const total = taxableSubtotal + shippingFee;
    user.loyaltyPoints -= pointsUsed;
    await user.save({ session });

    const [order] = await Order.create([{ user: user._id, items: orderItems, shippingAddress, paymentMethod,
      paymentStatus: paymentMethod === "DEMO_CARD" ? "Paid" : "Pending", subtotal, shippingFee,
      discount: couponDiscount, loyaltyDiscount, couponCode: code, total, status: "Placed" }], { session });
    await session.commitTransaction();
    req.app.get("io").to(`user:${user._id}`).emit("order:updated", order);
    req.app.get("io").to("admins").emit("admin:orderCreated", order);
    res.status(201).json(order);
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally { session.endSession(); }
});

router.get("/mine", protect, async (req, res) => res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 })));

router.get("/:id", protect, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") return res.status(403).json({ message: "Not authorized" });
  res.json(order);
});

router.get("/", protect, adminOnly, async (_req, res) => res.json(await Order.find().populate("user", "name email").sort({ createdAt: -1 })));

router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!allowedStatuses.includes(status)) return res.status(400).json({ message: "Invalid order status" });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  const previous = order.status;
  order.status = status;
  if (status === "Delivered" && previous !== "Delivered" && order.loyaltyPointsEarned === 0) {
    const points = Math.floor(order.total / 100);
    order.loyaltyPointsEarned = points;
    await User.findByIdAndUpdate(order.user, { $inc: { loyaltyPoints: points } });
  }
  if (status === "Cancelled" && previous !== "Cancelled") {
    await Product.bulkWrite(order.items.map(item => ({ updateOne: { filter: { _id: item.product }, update: { $inc: { stock: item.quantity } } } })));
    if (order.loyaltyPointsEarned) await User.findByIdAndUpdate(order.user, { $inc: { loyaltyPoints: -order.loyaltyPointsEarned } });
  }
  await order.save();
  req.app.get("io").to(`user:${order.user}`).emit("order:updated", order);
  req.app.get("io").to("admins").emit("admin:orderUpdated", order);
  res.json(order);
});

router.post("/:id/return", protect, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "Delivered") return res.status(400).json({ message: "Returns can be requested only for delivered orders" });
  if (order.returnRequest?.status && order.returnRequest.status !== "None") return res.status(400).json({ message: "Return request already exists" });
  order.returnRequest = { status: "Requested", reason: String(req.body.reason || "Changed my mind"), requestedAt: new Date() };
  await order.save();
  req.app.get("io").to("admins").emit("admin:returnRequested", order);
  res.json(order);
});

router.patch("/:id/return", protect, adminOnly, async (req, res) => {
  const allowed = ["Approved", "Rejected", "Refunded"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid return status" });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  order.returnRequest.status = req.body.status;
  await order.save();
  req.app.get("io").to(`user:${order.user}`).emit("order:updated", order);
  res.json(order);
});

export { coupons };
export default router;
