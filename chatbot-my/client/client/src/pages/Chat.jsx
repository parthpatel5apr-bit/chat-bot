import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import "./chat.css";

export default function Chat() {
  const { me, logout, request } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);

  // Load contacts (for demo, fetch all users except me)
  useEffect(() => {
    async function loadContacts() {
      const res = await request("/api/auth/users", "GET"); // you can create this route in backend
      setContacts(res.users.filter((u) => u.id !== me.id));
      if (res.users.length > 0) setSelectedId(res.users[0].id);
    }
    loadContacts();
  }, [me]);

  // Load messages when contact changes
  useEffect(() => {
    async function loadMessages() {
      if (!selectedId) return;
      const res = await request(`/api/messages/${selectedId}`, "GET");
      setMessages(res.messages);
    }
    loadMessages();
  }, [selectedId]);

  async function handleSend(content) {
    if (!selectedId || !content.trim()) return;
    const res = await request(`/api/messages/${selectedId}`, "POST", { content });
    setMessages((prev) => [...prev, res.message]);
  }

  const selected = contacts.find((c) => c.id === selectedId);

  return (
    <div className="chat-app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="me">
            <div className="avatar">{me?.name?.[0]?.toUpperCase()}</div>
            <div className="info">
              <div className="name">{me?.name}</div>
              <div className="about">{me?.about}</div>
            </div>
          </div>
          <button className="logout" onClick={logout}>Logout</button>
        </div>
        <Sidebar contacts={contacts} selectedId={selectedId} onSelect={setSelectedId} />
      </aside>

      <main className="chat-main">
        {selected ? (
          <ChatWindow
            contact={selected}
            messages={messages}
            onSend={handleSend}
            meId={me.id}
          />
        ) : (
          <div className="empty-state">Select a chat to start messaging</div>
        )}
      </main>
    </div>
  );
}