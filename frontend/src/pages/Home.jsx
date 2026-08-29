import React from "react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api";
import ProductCard from "../components/ProductCard";

const categories = [
  { name: "Electronics", icon: "⌚", tone: "category-blue", text: "Smart gadgets & accessories" },
  { name: "Fashion", icon: "👟", tone: "category-purple", text: "Everyday style essentials" },
  { name: "Home", icon: "🏠", tone: "category-green", text: "Make your space better" },
  { name: "Lifestyle", icon: "🧴", tone: "category-orange", text: "Useful daily essentials" }
];

export default function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get("/products?featured=true").then(({ data }) => setProducts(data.slice(0, 4))).catch(console.error);
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">THIRANEXMART • EVERYDAY SHOPPING</span>
            <h1>Shop smarter. <span>Live better.</span></h1>
            <p>Discover products for your home, work, travel and everyday life — with a fast, simple and reliable shopping experience.</p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-large" to="/shop">Start Shopping <span>→</span></Link>
              <Link className="btn btn-light btn-large" to="/shop?category=Electronics">Explore Electronics</Link>
            </div>
            <div className="trust-row"><span>✓ Secure checkout</span><span>✓ Easy order tracking</span><span>✓ Mobile friendly</span></div>
          </div>
          <div className="hero-showcase">
            <div className="hero-glow" />
            <div className="showcase-card showcase-main">
              <div className="showcase-top"><span>Trending now</span><b>NEW</b></div>
              <div className="showcase-icon">🛍️</div>
              <h3>Everything in one cart</h3>
              <p>Browse • Add to cart • Checkout • Track</p>
              <Link to="/shop" className="showcase-link">Explore the store →</Link>
            </div>
            <div className="float-card float-delivery">🚚 <span><b>Fast delivery</b><small>Across India</small></span></div>
            <div className="float-card float-secure">🔒 <span><b>Secure</b><small>Protected checkout</small></span></div>
          </div>
        </div>
      </section>

      <section className="section category-section">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">SHOP BY CATEGORY</span><h2>Find what you need</h2></div></div>
          <div className="category-grid">
            {categories.map(c => <Link key={c.name} to={`/shop?category=${c.name}`} className={`category-card ${c.tone}`}><span className="category-icon">{c.icon}</span><div><h3>{c.name}</h3><p>{c.text}</p></div><b>→</b></Link>)}
          </div>
        </div>
      </section>

      <section className="section featured-section">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">POPULAR NOW</span><h2>Featured products</h2><p className="section-subtitle">Handpicked essentials people love.</p></div><Link to="/shop">View all →</Link></div>
          <div className="product-grid">{products.map(p => <ProductCard key={p._id} product={p} />)}</div>
        </div>
      </section>

      <section className="promo-section">
        <div className="container promo-card">
          <div><span className="eyebrow">DAILY ESSENTIALS</span><h2>Good products. Fair prices.</h2><p>Free shipping above ₹999 and a smooth order journey from checkout to delivery.</p></div>
          <Link className="btn btn-primary btn-large" to="/shop">Shop deals →</Link>
        </div>
      </section>

      <section className="section retention-section"><div className="container retention-grid"><div><span className="eyebrow">SHOP • EARN • RETURN</span><h2>A better everyday shopping loop</h2><p>Earn loyalty points on delivered orders, unlock referral rewards, save with coupons and request returns from your account.</p><Link className="btn btn-primary" to="/account">Explore Rewards →</Link></div><div className="retention-cards"><div>🎁 <b>Loyalty</b><small>1 point = ₹1 discount</small></div><div>👥 <b>Referral</b><small>100 points for both users</small></div><div>⭐ <b>Verified reviews</b><small>Real buyers build trust</small></div><div>↩️ <b>Easy returns</b><small>Request after delivery</small></div></div></div></section>

      <section className="benefits section">
        <div className="container benefit-grid">
          <div><span className="benefit-icon">🚚</span><h3>Simple delivery</h3><p>Clear shipping fee and free shipping above ₹999.</p></div>
          <div><span className="benefit-icon">🔐</span><h3>Protected accounts</h3><p>JWT authentication with role-based admin controls.</p></div>
          <div><span className="benefit-icon">⚡</span><h3>Live updates</h3><p>Order status can update in real time without refresh.</p></div>
        </div>
      </section>
    </>
  );
}
