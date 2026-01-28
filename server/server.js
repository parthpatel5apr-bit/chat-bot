import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import http from "http";
import bcrypt from "bcryptjs";
import { Server } from "socket.io";

import User from "./models/User.js";
import { Group } from "./models/Group.js";
import { Message } from "./models/Message.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "http://localhost:3000" },
});

app.use(cors());
app.use(express.json());

/* ---------- DB ---------- */
mongoose
  .connect("mongodb://127.0.0.1:27017/chatapp")
  .then(() => console.log("✅ MongoDB connected"))
  .catch((e) => console.error("❌ Mongo error:", e));

/* ---------- REGISTER ---------- */
app.post("/api/auth/register", async (req, res) => {
  try {
    console.log("REGISTER BODY:", req.body);

    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const exists = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      email,
      password: hashed,
    });

    await user.save();

    res.status(201).json({ message: "Registered successfully" });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

/* ---------- LOGIN ---------- */
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    res.json({
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ---------- SOCKET ---------- */
io.on("connection", (socket) => {
  socket.on("joinRoom", async ({ room }) => {
    socket.join(room);
    const history = await Message.find({ room });
    socket.emit("receiveHistory", history);
  });

  socket.on("sendMessage", async (msg) => {
    const message = new Message(msg);
    await message.save();
    io.to(msg.room).emit("receiveMessage", msg);
  });
});

server.listen(5000, () =>
  console.log("🚀 Server running at http://localhost:5000")
);
