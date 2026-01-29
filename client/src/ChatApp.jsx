import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "./ChatApp.css";

// MUI
import {
  Avatar,
  Badge,
  IconButton,
  Popover,
  Button,
  Divider,
} from "@mui/material";

import ChatIcon from "@mui/icons-material/Chat";
import CallIcon from "@mui/icons-material/Call";
import GroupsIcon from "@mui/icons-material/Groups";
import SettingsIcon from "@mui/icons-material/Settings";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";

const SOCKET_URL = "http://localhost:5001";

export default function ChatApp({ currentUser }) {
  const socketRef = useRef(null);

  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [room, setRoom] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);

  // profile
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);

  /* ---------------- SOCKET ---------------- */
  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on("receiveMessage", (msg) => {
      if (msg.room === room) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => socketRef.current.disconnect();
  }, [room]);

  /* ---------------- USERS ---------------- */
  useEffect(() => {
    const defaultUsers = [{ username: "saurav", profile: null }];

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

    const me = storedUsers.find((u) => u.username === currentUser);
    setCurrentUserProfile(me?.profile || null);
  }, [currentUser]);

  /* ---------------- CHAT ---------------- */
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

  /* ---------------- GROUP ---------------- */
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

  /* ---------------- PROFILE ---------------- */
  const handleProfileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
      const updated = storedUsers.map((u) =>
        u.username === currentUser
          ? { ...u, profile: reader.result }
          : u
      );
      localStorage.setItem("users", JSON.stringify(updated));
      setCurrentUserProfile(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const openProfile = (e) => setAnchorEl(e.currentTarget);
  const closeProfile = () => setAnchorEl(null);

  /* ---------------- UI ---------------- */
  return (
    <div className="chat-container">
      {/* 🔥 LEFT ICON BAR (WHATSAPP STYLE) */}
      <div className="icon-sidebar">
        <IconButton>
          <Badge badgeContent={1} color="success">
            <ChatIcon />
          </Badge>
        </IconButton>

        <IconButton>
          <Badge badgeContent={1} color="error">
            <CallIcon />
          </Badge>
        </IconButton>

        <IconButton>
          <GroupsIcon />
        </IconButton>

        <div className="icon-spacer" />

        <IconButton>
          <SettingsIcon />
        </IconButton>

        <IconButton onClick={openProfile}>
          <Avatar src={currentUserProfile}>
            {currentUser[0].toUpperCase()}
          </Avatar>
        </IconButton>
      </div>

      {/* EXISTING SIDEBAR (UNCHANGED LOGIC) */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h3>Chats</h3>
          <button onClick={() => setShowGroupModal(true)}>＋</button>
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
            <Avatar src={u.profile}>{u.username[0].toUpperCase()}</Avatar>

            <div className="user-info">
              <div className="user-name">{u.username}</div>
              <div className="tap-text">Tap to chat</div>
            </div>
          </div>
        ))}
      </aside>

      {/* CHAT WINDOW */}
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

      {/* PROFILE POPOVER */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={closeProfile}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <div style={{ padding: 20, width: 220, textAlign: "center" }}>
          <Avatar
            src={currentUserProfile}
            sx={{ width: 80, height: 80, margin: "auto" }}
          >
            {currentUser[0].toUpperCase()}
          </Avatar>

          <h3>{currentUser}</h3>

          <Divider sx={{ my: 1 }} />

          <Button
            component="label"
            variant="outlined"
            startIcon={<PhotoCameraIcon />}
            fullWidth
          >
            Change Photo
            <input
              hidden
              type="file"
              accept="image/*"
              onChange={handleProfileChange}
            />
          </Button>
        </div>
      </Popover>

      {/* GROUP MODAL (ADDED CLOSE BUTTON) */}
      {showGroupModal && (
        <div className="modal-bg">
          <div className="modal">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3>Create Group</h3>
              <button onClick={() => setShowGroupModal(false)}>✖</button>
            </div>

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
