import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <>
      <div className="announcement">✨ Free delivery on orders above ₹999 <span>•</span> Secure checkout <span>•</span> Live order tracking</div>
      <header className="header">
        <div className="container nav">
          <Link className="brand" to="/" onClick={closeMenu}>
            <span className="brand-mark">T</span>
            <span>Thiranex<span>Mart</span></span>
          </Link>

          <nav className={`nav-links ${open ? "open" : ""}`}>
            <NavLink to="/" onClick={closeMenu}>Home</NavLink>
            <NavLink to="/shop" onClick={closeMenu}>Shop</NavLink>
            {user && <NavLink to="/orders" onClick={closeMenu}>My Orders</NavLink>}
            {user && <NavLink to="/account" onClick={closeMenu}>Rewards</NavLink>}
            {user?.role === "admin" && <NavLink to="/admin" onClick={closeMenu}>Admin</NavLink>}
          </nav>

          <div className="nav-actions">
            <Link className="cart-link" to="/cart" aria-label="Shopping cart">🛒 <b>{count}</b></Link>
            {user ? (
              <button className="btn btn-ghost logout-btn" onClick={logout}>Logout</button>
            ) : (
              <Link className="btn btn-primary login-btn" to="/login">Login</Link>
            )}
            <button className="menu-btn" onClick={() => setOpen(v => !v)} aria-label="Toggle navigation">☰</button>
          </div>
        </div>
      </header>
    </>
  );
}
