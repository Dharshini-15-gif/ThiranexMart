import React from "react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [wishlisted, setWishlisted] = useState(false);
  useEffect(() => { if (user) api.get("/users/me").then(({data}) => setWishlisted((data.wishlist || []).some(x => (x._id || x).toString() === product._id))).catch(()=>{}); }, [user, product._id]);
  const toggleWish = async e => { e.preventDefault(); if (!user) return; const { data } = await api.post(`/users/wishlist/${product._id}`); setWishlisted(data.wishlisted); };
  return <article className="product-card">
    <div className="product-image-wrap"><Link to={`/product/${product._id}`}><img src={product.image} alt={product.name} className="product-image" /></Link>{product.stock <= 5 && <span className="stock-badge">Only {product.stock} left</span>}<button className={`wish-btn ${wishlisted ? "active" : ""}`} onClick={toggleWish} title={user ? "Wishlist" : "Login to wishlist"}>♡</button></div>
    <div className="product-body"><span className="category">{product.category}</span><Link to={`/product/${product._id}`}><h3>{product.name}</h3></Link><p className="rating">★ {(product.rating || 0).toFixed(1)} · {product.reviews?.length || 0} reviews</p><div className="product-row"><strong>₹{product.price.toLocaleString("en-IN")}</strong><button className="btn btn-primary btn-small" disabled={!product.stock} onClick={() => addToCart(product)}>{product.stock ? "Add to Cart" : "Sold Out"}</button></div></div>
  </article>;
}
