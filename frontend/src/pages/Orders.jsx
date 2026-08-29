import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import OrderStatus from "../components/OrderStatus";

export default function Orders() {
  const [orders,setOrders]=useState([]); const [message,setMessage]=useState("");
  const load=()=>api.get("/orders/mine").then(({data})=>setOrders(data)); useEffect(()=>{load()},[]);
  const requestReturn=async(id)=>{const reason=window.prompt("Why are you returning this order?","Product not as expected");if(!reason)return;try{await api.post(`/orders/${id}/return`,{reason});setMessage("Return request submitted. Our team will review it.");load();}catch(e){setMessage(e.response?.data?.message||"Unable to request return");}};
  return <section className="section"><div className="container"><div className="section-head"><div><span className="eyebrow">ACCOUNT</span><h1>My orders</h1><p className="section-subtitle">Track deliveries and manage returns from one place.</p></div></div>{message&&<div className="success">{message}</div>}{!orders.length?<div className="empty">You have not placed an order yet. <Link to="/shop">Start shopping →</Link></div>:<div className="orders-list">{orders.map(order=><div className="order-card" key={order._id}><Link to={`/orders/${order._id}`}><div className="order-top"><div><b>Order #{order._id.slice(-8).toUpperCase()}</b><small>{new Date(order.createdAt).toLocaleString()}</small></div><span className="status-pill">{order.status}</span></div><OrderStatus status={order.status}/><div className="order-bottom"><strong>₹{order.total.toLocaleString("en-IN")}</strong><span>{order.items.length} item(s) · {order.paymentStatus}</span></div></Link>{order.status==="Delivered"&&(!order.returnRequest||order.returnRequest.status==="None")&&<button className="btn btn-light return-btn" onClick={()=>requestReturn(order._id)}>↩ Request Return</button>}{order.returnRequest?.status&&order.returnRequest.status!=="None"&&<span className="return-status">Return: {order.returnRequest.status}</span>}</div>)}</div>}</div></section>;
}
