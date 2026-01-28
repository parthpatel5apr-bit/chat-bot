import React, { useEffect, useRef } from "react";
import MessageInput from "./MessageInput";

export default function ChatWindow({ contact, messages, onSend, meId }) {
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, contact?.id]);

  return (
    <div className="chat-window">
      <header className="chat-header">
        <div className="avatar">{contact.name[0].toUpperCase()}</div>
        <div className="title">
          <div className="name">{contact.name}</div>
          <div className="status">{contact.about}</div>
        </div>
      </header>

      <div className="messages" ref={listRef}>
        {messages.length === 0 ? (
          <div className="empty-thread">No messages yet. Say hi!</div>
        ) : (
          messages.map((m) => {
            const mine = m.fromUserId === meId;
            return (
              <div key={m._id} className={`bubble ${mine ? "mine" : "theirs"}`}>
                <div className="content">{m.content}</div>
                <div className="stamp">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="input-row">
        <MessageInput onSend={onSend} />
      </div>
    </div>
  );
}