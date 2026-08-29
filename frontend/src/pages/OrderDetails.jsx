import React from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import OrderStatus from "../components/OrderStatus";

export default function OrderDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [returnMsg, setReturnMsg] = useState("");

  useEffect(() => {
    api.get(`/orders/${id}`).then(({data}) => setOrder(data));
    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");
    if (user?.id) socket.emit("join:user", user.id);
    socket.on("order:updated", updated => {
      if (updated?._id === id) setOrder(updated);
    });
    return () => socket.disconnect();
  }, [id, user?.id]);

  const requestReturn = async () => { const reason = window.prompt("Reason for return", "Product not as expected"); if (!reason) return; try { const {data}=await api.post(`/orders/${id}/return`, {reason}); setOrder(data); setReturnMsg("Return request submitted successfully."); } catch (e) { setReturnMsg(e.response?.data?.message || "Unable to request return"); } };

  if (!order) return <div className="empty">Loading order...</div>;

  return <section className="section"><div className="container narrow">
    <span className="eyebrow">ORDER TRACKING</span>
    <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
    <p className="muted">Live status updates appear automatically on this page.</p>
    <div className="order-detail-card">
      {returnMsg && <div className="success">{returnMsg}</div>}
      <div className="order-meta"><span>Payment: <b>{order.paymentStatus}</b></span><span>{order.paymentMethod === "COD" ? "Cash on Delivery" : "Demo Card"}</span></div>
      <OrderStatus status={order.status}/>
      <h2>Items</h2>
      {order.items.map(item => <div className="mini-item" key={item.product}><img src={item.image} alt={item.name}/><div><b>{item.name}</b><small>Qty {item.quantity}</small></div><strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong></div>)}
      <div className="address"><b>Delivery to</b><p>{order.shippingAddress.fullName}, {order.shippingAddress.phone}<br/>{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p></div>
      <div className="summary compact"><div><span>Subtotal</span><b>₹{order.subtotal.toLocaleString("en-IN")}</b></div>{order.discount>0&&<div><span>Coupon ({order.couponCode})</span><b>-₹{order.discount}</b></div>}{order.loyaltyDiscount>0&&<div><span>Loyalty discount</span><b>-₹{order.loyaltyDiscount}</b></div>}<div><span>Shipping</span><b>{order.shippingFee ? `₹${order.shippingFee}` : "FREE"}</b></div><div className="summary-total"><span>Total</span><strong>₹{order.total.toLocaleString("en-IN")}</strong></div></div>
    </div>{order.status === "Delivered" && (!order.returnRequest || order.returnRequest.status === "None") && <button className="btn btn-light" onClick={requestReturn}>↩ Request Return</button>}{order.returnRequest?.status && order.returnRequest.status !== "None" && <div className="return-status">Return request: {order.returnRequest.status} · {order.returnRequest.reason}</div>}
  </div></section>;
}
