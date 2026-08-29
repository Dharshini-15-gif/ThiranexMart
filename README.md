# ThiranexMart – Real-World Full-Stack E-Commerce Web Application

ThiranexMart is a production-style learning project designed around **real e-commerce problems**, not just a basic product/cart demo. It combines React, Node.js, Express, MongoDB, JWT and Socket.IO with customer-retention, trust, inventory and operations features.

## What real-world problems does it solve?

### 1. Competition & low customer loyalty
- Loyalty points: earn points from delivered orders; 1 point = ₹1 discount.
- Referral rewards: both sides receive 100 points when a referral is used.
- Personalized recommendations based on shopping/wishlist signals.
- Wishlist and product sharing-ready UI.
- Verified customer reviews.

### 2. Security & fraud risks
- bcrypt password hashing.
- JWT authentication and role-based authorization.
- Admin-only product/order/return controls.
- Verified-purchase reviews only.
- No real card data is stored. Demo Card is intentionally non-monetary.
- Production payment gateway integration point is documented below.

### 3. Performance & UX
- Responsive mobile-first interface.
- Search, category filters and sorting reduce choice overload.
- Quick checkout with fewer steps.
- Persistent cart using localStorage.
- Product recommendations and related products.
- Clear shipping/discount/loyalty breakdown.

### 4. Operations & logistics
- Stock is checked during checkout and decremented atomically inside a MongoDB transaction.
- Free shipping above ₹999; otherwise ₹49.
- Real-time order-status updates with Socket.IO.
- Customer return request flow after delivery.
- Admin return approval/rejection/refund workflow.
- Admin low-stock visibility.

### 5. Rising costs
- Referral and loyalty features encourage organic retention.
- Coupons reduce the need for constant paid advertising.
- Modular frontend/backend structure makes maintenance easier.
- MongoDB indexes support common catalog/order queries.

## Features

### Customer
- Register/login/logout
- Role-based access
- Product catalog
- Search/category/sort
- Product details and related products
- Wishlist
- Add/update/remove cart
- Coupon codes: `WELCOME10`, `SAVE150`, `FESTIVE20`
- Loyalty point redemption
- Referral rewards
- COD and Demo Card checkout
- Order history
- Live order tracking
- Verified-purchase reviews
- Return requests
- Personalized recommendations

### Admin
- Product CRUD
- Inventory management
- Low-stock monitoring
- Customer order management
- Real-time order events
- Return/refund management
- Revenue, product and order metrics

## Tech Stack

Frontend: React, Vite, React Router, Axios, Socket.IO Client, CSS

Backend: Node.js, Express, MongoDB/Mongoose, JWT, bcryptjs, Socket.IO, dotenv, CORS

## Project structure

```text
ThiranexMart/
├── backend/
│   ├── src/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── styles.css
│   └── .env.example
└── README.md
```

## Run locally

Prerequisites: Node.js 18+ and MongoDB Atlas (recommended) or a MongoDB deployment that supports transactions.

### Backend

```bash
cd backend
npm install
```

Create `.env` from `.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Seed demo products/admin:

```bash
npm run seed
```

Run:

```bash
npm run dev
```

### Frontend

```bash
cd frontend
npm install
```

Create `.env` from `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Run:

```bash
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Demo admin

```text
Email: admin@thiranexmart.com
Password: Admin@123
```

## GitHub

From the project root:

```bash
git init
git add .
git commit -m "Build ThiranexMart real-world e-commerce application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/thiranex-mart.git
git push -u origin main
```

Never commit `.env` or `node_modules`.

## Cloud deployment

### Backend – Render
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`

### Frontend – Vercel
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables:
  - `VITE_API_URL=https://YOUR-BACKEND-DOMAIN/api`
  - `VITE_SOCKET_URL=https://YOUR-BACKEND-DOMAIN`

### Netlify alternative
- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `frontend/dist`

## Production upgrade path

This project deliberately uses Demo Card so it cannot accidentally process real money. For a commercial deployment, replace it with a real gateway such as Razorpay/Stripe and verify payment signatures on the backend. Also add HTTPS-only authentication strategy, rate limiting, Cloudinary/S3 image storage, email/SMS notifications, tax rules, audit logs, pagination and monitoring.

## Real-time flow

Admin changes an order → backend updates MongoDB → Socket.IO emits `order:updated` to the customer's room → customer sees the new status without refreshing.

## Presentation-ready project statement

> **ThiranexMart is a secure, responsive full-stack e-commerce platform designed to solve real-world challenges including customer retention, fraudulent reviews, inventory synchronization, cart abandonment, secure authentication, personalized recommendations, loyalty rewards, order tracking and return management.**
