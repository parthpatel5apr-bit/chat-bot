import React from "react";
import ProfileBadge from "./ProfileBadge";
import { useAuth } from "../auth/authContext";

const TopBar: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { me } = useAuth();
  return (
    <div className="topbar">
      <div className="profile-menu">
        <ProfileBadge name={me?.name || "?"} />
        <div>
          <div style={{ fontWeight: 700 }}>{me?.name}</div>
          <div style={{ color: "var(--text-dim)", fontSize: 12 }}>{me?.about}</div>
        </div>
      </div>
      <button className="btn" style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--text)" }} onClick={onLogout}>
        Logout
      </button>
    </div>
  );
};

export default TopBar;