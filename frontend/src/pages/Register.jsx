import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthForm } from "./Login";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({name:"", email:"", password:"", referralCode:""});
  const [error, setError] = useState("");

  const submit = async e => {
    e.preventDefault();
    try { await register(form.name, form.email, form.password, form.referralCode); navigate("/"); }
    catch (err) { setError(err.response?.data?.message || "Registration failed"); }
  };

  return <AuthForm title="Create your account" subtitle="Shop faster and track every order." submit={submit} error={error}
    fields={<><input required minLength="2" placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input required type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input required minLength="6" type="password" placeholder="Password (6+ characters)" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><input placeholder="Referral code (optional)" value={form.referralCode} onChange={e=>setForm({...form,referralCode:e.target.value.toUpperCase()})}/></>}
    footer={<>Already have an account? <Link to="/login">Login</Link></>}
  />;
}
