import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import axios from "axios";
import "../Chat.css";

const socket = io("http://localhost:5000");

const ChatApp = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    const decoded = JSON.parse(atob(token.split(".")[1]));
    setUser({ username: decoded.username });

    axios.get("http://localhost:5000/api/users").then((res) => {
      setContacts(res.data.users);
    });

    axios.get("http://localhost:5000/api/groups").then((res) => {
      setGroups(res.data.groups);
    });
  }, [navigate]);

  useEffect(() => {
    if (user && selectedChat?.type === "user") {
      socket.emit("joinRoom", {
        fromUser: user.username,
        toUser: selectedChat.username,
      });
    } else if (user && selectedChat?.type === "group") {
      socket.emit("joinGroup", {
        groupName: selectedChat.name,
        username: user.username,
      });
    }
  }, [user, selectedChat]);

  useEffect(() => {
    socket.on("receiveMessage", (data) => {
      setMessages((prev) => [...prev, data]);
    });
    socket.on("receiveGroupMessage", (data) => {
      setMessages((prev) => [...prev, data]);
    });
    socket.on("systemMessage", (msg) => {
      setMessages((prev) => [
        ...prev,
        { fromUser: "System", text: msg, time: new Date().toLocaleTimeString() },
      ]);
    });
    return () => {
      socket.off("receiveMessage");
      socket.off("receiveGroupMessage");
      socket.off("systemMessage");
    };
  }, []);

  const sendMessage = () => {
    if (!text.trim() || !user || !selectedChat) return;
    const message = {
      fromUser: user.username,
      text,
      time: new Date().toLocaleTimeString(),
    };

    if (selectedChat.type === "user") {
      message.toUser = selectedChat.username;
      socket.emit("sendMessage", message);
    } else {
      message.groupName = selectedChat.name;
      socket.emit("sendGroupMessage", message);
    }

    setMessages((prev) => [...prev, message]);
    setText("");
  };

  const getGroupEmoji = (name) => {
    if (name.toLowerCase().includes("family")) return "👨‍👩‍👧‍👦";
    if (name.toLowerCase().includes("work")) return "💼";
    return "👥";
  };

  const renderUserIcon = () => <div className="silhouette-icon" />;

  return (
    <div className="chat-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h3>Users</h3>
        {contacts.map((c) => (
          <div
            key={c.username}
            className={`contact ${selectedChat?.username === c.username ? "active" : ""}`}
            onClick={() => {
              setSelectedChat({ type: "user", username: c.username });
              setMessages([]);
            }}
          >
            <div className="profile-icon circle">{renderUserIcon()}</div>
            {c.username}
          </div>
        ))}

        <h3>Groups</h3>
        {groups.map((g) => (
          <div
            key={g.name}
            className={`contact ${selectedChat?.name === g.name ? "active" : ""}`}
            onClick={() => {
              setSelectedChat({
                type: "group",
                name: g.name,
                emoji: getGroupEmoji(g.name),
                members: g.members,
              });
              setMessages([]);
            }}
          >
            <div className="profile-icon circle emoji">{getGroupEmoji(g.name)}</div>
            {g.name}
          </div>
        ))}
      </div>

      {/* Chat Window */}
      <div className="chat-box">
        {selectedChat ? (
          <>
            <div className="chat-header">
              <div className="profile-icon circle">
                {selectedChat.type === "group" ? (
                  <span className="emoji">{selectedChat.emoji}</span>
                ) : (
                  renderUserIcon()
                )}
              </div>
              <div>
                <div>{selectedChat.type === "group" ? selectedChat.name : selectedChat.username}</div>
                {selectedChat.type === "group" && (
                  <div className="group-members">
                    Members: {selectedChat.members?.join(", ")}
                  </div>
                )}
              </div>
            </div>

            <div className="chat-messages">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`message ${msg.fromUser === user.username ? "sent" : "received"}`}
                >
                  <strong>{msg.fromUser}</strong>: <span>{msg.text}</span>
                  <small>{msg.time}</small>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message"
              />
              <button onClick={sendMessage}>Send</button>
            </div>
          </>
        ) : (
          <div className="chat-placeholder">Select a user or group to start chatting</div>
        )}
      </div>
    </div>
  );
};

export default ChatApp;