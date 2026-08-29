import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async e => {
    e.preventDefault();
    try { await login(email, password); navigate(location.state?.from || "/"); }
    catch (err) { setError(err.response?.data?.message || "Login failed"); }
  };

  return <AuthForm title="Welcome back" subtitle="Sign in to continue shopping." submit={submit} error={error}
    fields={<><input required type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /><input required type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} /></>}
    footer={<>New to ThiranexMart? <Link to="/register">Create account</Link></>}
  />;
}

export function AuthForm({ title, subtitle, submit, error, fields, footer }) {
  return <section className="auth-page"><form className="auth-card" onSubmit={submit}><div className="auth-logo">T</div><h1>{title}</h1><p>{subtitle}</p>{fields}{error && <div className="error">{error}</div>}<button className="btn btn-primary btn-large full">Continue</button><small>{footer}</small></form></section>;
}
