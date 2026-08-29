import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, subtotal, shipping, total } = useCart();

  if (!cart.length) return (
    <div className="empty page-empty"><h2>Your cart is empty</h2><p>Add something useful to your cart.</p><Link className="btn btn-primary" to="/shop">Browse Products</Link></div>
  );

  return (
    <section className="section">
      <div className="container checkout-grid">
        <div>
          <div className="section-head"><div><span className="eyebrow">YOUR CART</span><h1>Shopping cart</h1></div></div>
          <div className="cart-list">
            {cart.map(item => (
              <div className="cart-item" key={item.productId}>
                <img src={item.image} alt={item.name} />
                <div className="cart-info"><h3>{item.name}</h3><p>₹{item.price.toLocaleString("en-IN")}</p>
                  <div className="qty"><button onClick={() => updateQuantity(item.productId, item.quantity - 1)} disabled={item.quantity === 1}>−</button><b>{item.quantity}</b><button onClick={() => updateQuantity(item.productId, item.quantity + 1)} disabled={item.quantity >= item.stock}>+</button></div>
                </div>
                <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
                <button className="icon-btn" onClick={() => removeFromCart(item.productId)}>✕</button>
              </div>
            ))}
          </div>
        </div>
        <Summary subtotal={subtotal} shipping={shipping} total={total} />
      </div>
    </section>
  );
}

export function Summary({ subtotal, shipping, total, checkout = true }) {
  return (
    <aside className="summary">
      <h2>Order summary</h2>
      <div><span>Subtotal</span><b>₹{subtotal.toLocaleString("en-IN")}</b></div>
      <div><span>Shipping</span><b>{shipping ? `₹${shipping}` : "FREE"}</b></div>
      <hr />
      <div className="summary-total"><span>Total</span><strong>₹{total.toLocaleString("en-IN")}</strong></div>
      {checkout && <Link className="btn btn-primary btn-large full" to="/checkout">Proceed to Checkout</Link>}
      <small>Free shipping on orders above ₹999.</small>
    </aside>
  );
}
