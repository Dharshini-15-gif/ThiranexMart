import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Product from "./models/Product.js";

const products = [
  {
    name: "AeroFit Everyday Sneakers",
    description: "Lightweight everyday sneakers with cushioned comfort for work, travel and casual use.",
    price: 1299,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    stock: 28,
    rating: 4.7,
    featured: true
  },
  {
    name: "UrbanCarry Laptop Backpack",
    description: "Water-resistant backpack with a padded laptop compartment and organized daily storage.",
    price: 1599,
    category: "Bags",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
    stock: 20,
    rating: 4.6,
    featured: true
  },
  {
    name: "PulseFit Smart Watch",
    description: "Modern smartwatch for activity tracking, notifications and everyday productivity.",
    price: 2499,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    stock: 16,
    rating: 4.5,
    featured: true
  },
  {
    name: "HomeBrew Electric Kettle",
    description: "Fast-boil electric kettle with a clean design for tea, coffee and daily kitchen use.",
    price: 999,
    category: "Home",
    image: "https://images.unsplash.com/photo-1594213114663-d94db9b171e5?auto=format&fit=crop&w=900&q=80",
    stock: 35,
    rating: 4.4,
    featured: false
  },
  {
    name: "GlowDesk LED Lamp",
    description: "Adjustable LED desk lamp suitable for studying, coding and work-from-home setups.",
    price: 799,
    category: "Home",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    stock: 42,
    rating: 4.3,
    featured: false
  },
  {
    name: "PureCotton Daily Tee",
    description: "Soft cotton regular-fit T-shirt designed for comfortable everyday wear.",
    price: 499,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    stock: 60,
    rating: 4.5,
    featured: true
  },
  {
    name: "QuickCharge 25W Adapter",
    description: "Compact fast-charging adapter for compatible smartphones and USB-C devices.",
    price: 699,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80",
    stock: 45,
    rating: 4.2,
    featured: false
  },
  {
    name: "Everyday Stainless Bottle",
    description: "Reusable insulated bottle designed for college, office, gym and travel.",
    price: 649,
    category: "Lifestyle",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80",
    stock: 50,
    rating: 4.6,
    featured: false
  }
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const password = await bcrypt.hash("Admin@123", 12);
  await User.findOneAndUpdate(
    { email: "admin@thiranexmart.com" },
    {
      name: "Thiranex Admin",
      email: "admin@thiranexmart.com",
      password,
      role: "admin",
      referralCode: "THIRANEX100"
    },
    { upsert: true, new: true }
  );

  await Product.deleteMany({});
  await Product.insertMany(products);

  console.log("Seed complete");
  console.log("Admin: admin@thiranexmart.com / Admin@123");

  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
