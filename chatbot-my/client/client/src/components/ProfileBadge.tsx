import React from "react";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { me, logout } = useAuth();

  if (!me) return null;

  return (
    <div
      style={{
        padding: "16px",
        borderBottom: "1px solid #ccc",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        background: "#f5f5f5",
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          background: "#999",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontWeight: "bold",
          fontSize: 20,
        }}
      >
        {me.name.charAt(0).toUpperCase()}
      </div>

      <div style={{ flexGrow: 1 }}>
        <div style={{ fontWeight: "bold" }}>{me.name}</div>
        <div style={{ fontSize: 12, color: "#666" }}>{me.about}</div>
      </div>

      <button
        onClick={logout}
        style={{
          background: "#e74c3c",
          color: "#fff",
          border: "none",
          padding: "6px 12px",
          borderRadius: 4,
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </div>
  );
}