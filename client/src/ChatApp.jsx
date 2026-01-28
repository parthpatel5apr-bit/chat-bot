import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "./ChatApp.css";

const SOCKET_URL = "http://localhost:5001";

export default function ChatApp({ currentUser }) {
  const socketRef = useRef(null);

  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [room, setRoom] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on("receiveMessage", (msg) => {
      if (msg.room === room) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => socketRef.current.disconnect();
  }, [room]);

  useEffect(() => {
    const defaultUsers = [
      { username: "Tarun", profile: null },
      { username: "Vishal", profile: null },
      { username: "Shivam", profile: null },
      { username: "loy", profile: null },
      { username: "maitri", profile: null },
      { username: "taimur", profile: null },
      { username: "saurav", profile: null },
    ];

    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");

    const allUsers = [
      ...defaultUsers,
      ...storedUsers.map((u) => ({
        username: u.username,
        profile: u.profile || null,
      })),
    ];

    const uniqueUsers = allUsers.filter(
      (u, index, self) =>
        u.username !== currentUser &&
        index === self.findIndex((x) => x.username === u.username)
    );

    setUsers(uniqueUsers);
  }, [currentUser]);

  const joinRoom = (roomId) => {
    setRoom(roomId);
    setMessages([]);
    socketRef.current.emit("joinRoom", {
      room: roomId,
      username: currentUser,
    });
  };

  const sendMessage = () => {
    if (!input.trim() || !room) return;

    const msg = {
      room,
      sender: currentUser,
      text: input,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    socketRef.current.emit("sendMessage", msg);
    setMessages((prev) => [...prev, msg]);
    setInput("");
  };

  const dmRoomId = (user) => [currentUser, user].sort().join("-");

  const toggleMember = (username) => {
    setSelectedMembers((prev) =>
      prev.includes(username)
        ? prev.filter((u) => u !== username)
        : [...prev, username]
    );
  };

  const createGroup = () => {
    if (!groupName || selectedMembers.length === 0) return;

    setGroups((prev) => [
      ...prev,
      { name: groupName, members: [currentUser, ...selectedMembers] },
    ]);

    setShowGroupModal(false);
    setGroupName("");
    setSelectedMembers([]);
    joinRoom(groupName);
  };

  const handleProfileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
      const updated = storedUsers.map((u) =>
        u.username === currentUser ? { ...u, profile: reader.result } : u
      );
      localStorage.setItem("users", JSON.stringify(updated));
      setUsers((prev) =>
        prev.map((u) =>
          u.username === currentUser ? { ...u, profile: reader.result } : u
        )
      );
    };
    reader.readAsDataURL(file);
  };

  const renderProfileIcon = (user) => {
    if (user.profile) {
      return (
        <img
          src={user.profile}
          alt="profile"
          className="profile-icon"
        />
      );
    }
    return (
      <div className="profile-icon initial-icon">
        {user.username.charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <div className="chat-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h3>Chats</h3>
          <button onClick={() => setShowGroupModal(true)}>＋</button>
        </div>

        <div
          className="current-user-wrapper"
          onMouseEnter={() => setShowPopup(true)}
          onMouseLeave={() => setShowPopup(false)}
        >
          <div className="current-user">
            {renderProfileIcon({ username: currentUser, profile: null })}
            <b>{currentUser}</b>
            <input type="file" accept="image/*" onChange={handleProfileChange} />
          </div>

          {showPopup && (
            <div className="profile-popup">
              <h4>{currentUser}'s Profile</h4>
              <p>You can update your profile picture here.</p>
              <p>More details can be added...</p>
            </div>
          )}
        </div>

        <p className="section">Groups</p>
        {groups.map((g) => (
          <div
            key={g.name}
            className="chat-item"
            onClick={() => joinRoom(g.name)}
          >
            👥 {g.name}
          </div>
        ))}

        <p className="section">Users</p>
        {users.map((u) => (
          <div
            key={u.username}
            className="chat-item"
            onClick={() => joinRoom(dmRoomId(u.username))}
          >
            {renderProfileIcon(u)}
            <div className="user-info">
              <div className="user-name">{u.username}</div>
              <div className="tap-text">Tap to chat</div>
            </div>
          </div>
        ))}
      </aside>

      <main className="chat-window">
        <div className="chat-header">{room || "Select a chat"}</div>

        <div className="chat-body">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`message ${
                m.sender === currentUser ? "sent" : "received"
              }`}
            >
              <span>{m.text}</span>
              <small>{m.time}</small>
            </div>
          ))}
        </div>

        {room && (
          <div className="chat-input">
            <input
              placeholder="Type a message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        )}
      </main>

      {showGroupModal && (
        <div className="modal-bg">
          <div className="modal">
            <h3>Create Group</h3>
            <input
              placeholder="Group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
            {users.map((u) => (
              <label key={u.username}>
                <input
                  type="checkbox"
                  onChange={() => toggleMember(u.username)}
                />
                {u.username}
              </label>
            ))}
            <button onClick={createGroup}>Create</button>
          </div>
        </div>
      )}
    </div>
  );
}