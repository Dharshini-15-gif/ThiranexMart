import React from "react";
import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tm_cart")) || []; }
    catch { return []; }
  });

  const persist = (next) => {
    setCart(next);
    localStorage.setItem("tm_cart", JSON.stringify(next));
  };

  const addToCart = (product) => {
    const existing = cart.find((x) => x.productId === product._id);
    const next = existing
      ? cart.map((x) => x.productId === product._id ? { ...x, quantity: Math.min(x.quantity + 1, product.stock) } : x)
      : [...cart, {
          productId: product._id,
          name: product.name,
          image: product.image,
          price: product.price,
          stock: product.stock,
          quantity: 1
        }];
    persist(next);
  };

  const updateQuantity = (productId, quantity) => {
    const item = cart.find((x) => x.productId === productId);
    if (!item) return;
    const safe = Math.max(1, Math.min(Number(quantity), item.stock));
    persist(cart.map((x) => x.productId === productId ? { ...x, quantity: safe } : x));
  };

  const removeFromCart = (productId) => persist(cart.filter((x) => x.productId !== productId));
  const clearCart = () => persist([]);

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const total = subtotal + shipping;
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQuantity, removeFromCart, clearCart, subtotal, shipping, total, count }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
