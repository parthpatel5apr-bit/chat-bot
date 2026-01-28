import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [about, setAbout] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await register(name.trim(), password, about.trim());
    } catch (err) {
      setError(err.message || "Registration failed. Try again.");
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
      <h2>Register</h2>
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
      <label>About (optional)</label>
      <input
        value={about}
        onChange={(e) => setAbout(e.target.value)}
        placeholder="Available"
      />
      <button type="submit">Register</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}