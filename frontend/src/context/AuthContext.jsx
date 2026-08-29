import React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tm_user")) || null; }
    catch { return null; }
  });

  const save = (data) => {
    localStorage.setItem("tm_token", data.token);
    localStorage.setItem("tm_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    save(data);
    return data.user;
  };

  const register = async (name, email, password, referralCode) => {
    const { data } = await api.post("/auth/register", { name, email, password, referralCode });
    save(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("tm_token");
    localStorage.removeItem("tm_user");
    setUser(null);
  };

  useEffect(() => {
    if (!localStorage.getItem("tm_token")) return;
    api.get("/auth/me").catch(() => logout());
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
