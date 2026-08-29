import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { createServer } from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import userRoutes from "./routes/users.js";
import reviewRoutes from "./routes/reviews.js";
import { protect } from "./middleware/auth.js";

const app = express();
const httpServer = createServer(app);

const clientUrl = process.env.CLIENT_URL || "http://localhost:5174";

const io = new Server(httpServer, {
  cors: { origin: clientUrl, methods: ["GET", "POST", "PUT", "PATCH", "DELETE"] }
});

app.set("io", io);

app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    name: "ThiranexMart API",
    status: "online",
    message: "E-commerce backend is running"
  });
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/reviews", reviewRoutes);

io.on("connection", (socket) => {
  socket.on("join:user", (userId) => {
    if (userId) socket.join(`user:${userId}`);
  });
  socket.on("join:admin", () => socket.join("admins"));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const port = process.env.PORT || 5000;

const start = async () => {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error("Missing MONGO_URI or JWT_SECRET in backend/.env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");

  httpServer.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });
};

start().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
