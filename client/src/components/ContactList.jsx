import React from "react";

export default function ContactsList({ contacts, active, setActive }) {
  return (
    <div className="contacts">
      {contacts.map((c) => (
        <div
          key={c.id}
          className={`contact ${active?.id === c.id ? "active" : ""}`}
          onClick={() => setActive(c)}
        >
          <div className="avatar">{c.name.charAt(0).toUpperCase()}</div>
          <div className="info">
            <div className="name">{c.name}</div>
            <div className="about">{c.about}</div>
          </div>
        </div>
      ))}
    </div>
  );
}