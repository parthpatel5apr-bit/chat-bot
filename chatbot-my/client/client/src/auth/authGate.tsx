import React, { useState } from "react";
import "../styles/theme.css";
import "../styles/layout.css";
import { useAuth } from "./authContext";

const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { me, register, login } = useAuth();
  const [mode, setMode] = useState<"login"|"register">("register");
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [error, setError] = useState("");

  if (me) return <>{children}</>;

  const submit = () => {
    setError("");
    try {
      if (!name.trim()) return setError("Name is required");
      if (mode === "register") register(name.trim(), about.trim());
      else login(name.trim());
    } catch (e: any) {
      setError(e.message || "Failed");
    }
  };

  return (
    <div style={{ display: "grid", placeItems: "center", height: "100%" }}>
      <div style={{ width: 380, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
        <h2 style={{ margin: 0, marginBottom: 16 }}>WhatsApp‑style Chat</h2>
        <div className="field">
          <label>Name</label>
          <input placeholder="e.g. Kavan" value={name} onChange={e => setName(e.target.value)} />
        </div>
        {mode === "register" && (
          <div className="field" style={{ marginTop: 10 }}>
            <label>About</label>
            <input placeholder="Available" value={about} onChange={e => setAbout(e.target.value)} />
          </div>
        )}
        {error && <div style={{ color: "#ff6b6b", marginTop: 10 }}>{error}</div>}
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button className="btn" onClick={submit}>{mode === "register" ? "Register & Enter" : "Login"}</button>
          <button className="btn" style={{ background: "transparent", color: "var(--text)", border: "1px solid var(--border)" }}
            onClick={() => setMode(m => m === "register" ? "login" : "register")}
          >
            {mode === "register" ? "Switch to Login" : "Switch to Register"}
          </button>
        </div>
        <p style={{ color: "var(--text-dim)", marginTop: 12, fontSize: 12 }}>
          Tip: Open two tabs, register two different users, then chat in real time.
        </p>
      </div>
    </div>
  );
};

export default AuthGate;