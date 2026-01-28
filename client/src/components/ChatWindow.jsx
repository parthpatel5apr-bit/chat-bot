import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function ChatWindow({ peer }) {
  const { request } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    if (!peer?.id) return;
    request(`/api/messages/${peer.id}`, "GET").then((res) => setMessages(res.messages));
  }, [peer?.id]);

  async function send(e) {
    e.preventDefault();
    if (!peer?.id || !text.trim()) return;
    const res = await request(`/api/messages/${peer.id}`, "POST", { content: text.trim() });
    setMessages((m) => [...m, res.message]);
    setText("");
  }

  return (
    <div className="chat-window">
      <div className="chat-header">{peer ? peer.name : "Select a contact"}</div>
      <div className="message-list">
        {messages.map((m) => (
          <div key={m._id} className={`message ${m.fromUserId === peer?.id ? "peer" : "me"}`}>
            <span>{m.content}</span>
          </div>
        ))}
      </div>
      <form className="message-input" onSubmit={send}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={peer ? "Type a message..." : "Select a contact to start"}
          disabled={!peer}
        />
        <button type="submit" disabled={!peer || !text.trim()}>Send</button>
      </form>
    </div>
  );
}