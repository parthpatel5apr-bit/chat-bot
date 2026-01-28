import React, { createContext, useContext, useEffect, useState } from "react";

const API_BASE = "http://localhost:5000"; // backend server
const SESSION_KEY = "wa-clone:session";

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null);

  useEffect(() => {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) {
      const parsed = JSON.parse(session);
      setMe(parsed.user);
    }
  }, []);

  async function request(path, method, body) {
    const session = localStorage.getItem(SESSION_KEY);
    const token = session ? JSON.parse(session).token : null;

    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || "Request failed");
    return data;
  }

  const register = async (name, password, about) => {
    const data = await request("/api/auth/register", "POST", { name, password, about });
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    setMe(data.user);
  };

  const login = async (name, password) => {
    const data = await request("/api/auth/login", "POST", { name, password });
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    setMe(data.user);
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setMe(null);
  };

  return (
    <AuthContext.Provider value={{ me, register, login, logout, request }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}