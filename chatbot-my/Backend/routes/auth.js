//backen//routes//auth.js
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, password, about } = req.body;
    if (!name || !password) return res.status(400).json({ error: "Name and password required" });

    const existing = await User.findOne({ name: name.toLowerCase() });
    if (existing) return res.status(409).json({ error: "User already exists. Please login." });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.toLowerCase().trim(),
      password: hashed,
      about: (about || "Available").trim(),
    });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user._id, name: user.name, about: user.about } });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Registration failed. Try again." });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { name, password } = req.body;
    if (!name || !password) return res.status(400).json({ error: "Name and password required" });

    const user = await User.findOne({ name: name.toLowerCase() });
    if (!user) return res.status(404).json({ error: "No such user. Please register." });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid password" });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user._id, name: user.name, about: user.about } });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login failed. Try again." });
  }
});

// Optional: get all users for contacts
router.get("/users", async (req, res) => {
  const users = await User.find({}, { _id: 1, name: 1, about: 1 });
  res.json({ users: users.map((u) => ({ id: u._id, name: u.name, about: u.about })) });
});

export default router;