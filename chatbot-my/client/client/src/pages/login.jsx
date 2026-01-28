import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(name.trim(), password);
    } catch (err) {
      setError(err.message || "Login failed. Try again.");
    }
  }

  return (
    <form
      onSubmit={submit}
      style={{
        maxWidth: 320,
        margin: "40px auto",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <h2>Login</h2>
      <label>Username</label>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. loy"
        required
      />
      <label>Password</label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••"
        required
      />
      <button type="submit">Login</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}