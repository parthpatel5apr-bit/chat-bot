import React from "react";

export default function Sidebar({ contacts, selectedId, onSelect }) {
  return (
    <div className="sidebar-list">
      {contacts.map((c) => (
        <button
          key={c.id}
          className={`contact ${selectedId === c.id ? "active" : ""}`}
          onClick={() => onSelect(c.id)}
        >
          <div className="avatar">{c.name[0].toUpperCase()}</div>
          <div className="meta">
            <div className="top">
              <span className="name">{c.name}</span>
            </div>
            <div className="preview">{c.about}</div>
          </div>
        </button>
      ))}
    </div>
  );
}