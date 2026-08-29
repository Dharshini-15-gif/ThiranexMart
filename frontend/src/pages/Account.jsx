import React from "react";
import { useEffect, useState } from "react";
import api from "../api";
import ProductCard from "../components/ProductCard";

export default function Account() {
  const [profile, setProfile] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [referral, setReferral] = useState("");
  const [message, setMessage] = useState("");
  const load = async () => {
    const [p, r] = await Promise.all([api.get("/users/me"), api.get("/products/recommended")]);
    setProfile(p.data); setRecommended(r.data);
  };
  useEffect(() => { load().catch(() => {}); }, []);
  const applyReferral = async e => {
    e.preventDefault(); setMessage("");
    try { const { data } = await api.post("/users/referral", { code: referral }); setMessage(data.message); setReferral(""); load(); }
    catch (err) { setMessage(err.response?.data?.message || "Unable to apply referral"); }
  };
  if (!profile) return <div className="empty">Loading your account...</div>;
  return <section className="section"><div className="container">
    <div className="account-hero"><div><span className="eyebrow">MY ACCOUNT</span><h1>Hi, {profile.name} 👋</h1><p>{profile.email}</p></div><div className="points-card"><span>LOYALTY BALANCE</span><strong>{profile.loyaltyPoints}</strong><small>1 point = ₹1 discount</small></div></div>
    <div className="account-grid">
      <div className="form-card"><h2>Referral rewards</h2><p className="muted">Share your code with friends. New and referring customers receive 100 points.</p><div className="referral-code">{profile.referralCode}</div><form onSubmit={applyReferral} className="inline-form"><input value={referral} onChange={e=>setReferral(e.target.value)} placeholder="Friend's referral code"/><button className="btn btn-primary">Apply</button></form>{message && <div className="success">{message}</div>}</div>
      <div className="form-card"><h2>Why shop with us?</h2><div className="account-features"><span>🔐 Secure account</span><span>🚚 Order tracking</span><span>🎁 Loyalty rewards</span><span>↩️ Easy return requests</span></div></div>
    </div>
    {recommended.length > 0 && <div className="section-mini"><span className="eyebrow">PERSONALIZED FOR YOU</span><h2>Recommended products</h2><div className="product-grid">{recommended.map(p=><ProductCard key={p._id} product={p}/>)}</div></div>}
  </div></section>;
}
