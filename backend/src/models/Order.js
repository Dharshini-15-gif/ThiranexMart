import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: String,
    image: String,
    price: Number,
    quantity: { type: Number, min: 1, required: true }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: {
      fullName: { type: String, required: true }, phone: { type: String, required: true },
      address: { type: String, required: true }, city: { type: String, required: true },
      state: { type: String, required: true }, pincode: { type: String, required: true }
    },
    paymentMethod: { type: String, enum: ["COD", "DEMO_CARD"], default: "COD" },
    paymentStatus: { type: String, enum: ["Pending", "Paid", "Failed"], default: "Pending" },
    subtotal: { type: Number, required: true }, shippingFee: { type: Number, required: true },
    discount: { type: Number, default: 0 }, loyaltyDiscount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" }, total: { type: Number, required: true },
    loyaltyPointsEarned: { type: Number, default: 0 },
    status: { type: String, enum: ["Placed", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"], default: "Placed" },
    returnRequest: {
      status: { type: String, enum: ["None", "Requested", "Approved", "Rejected", "Refunded"], default: "None" },
      reason: { type: String, default: "" }, requestedAt: { type: Date, default: null }
    }
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("Order", orderSchema);
