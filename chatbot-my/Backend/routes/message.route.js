// routes/message.route.js
import express from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import Message from "../models/Message.js";

const router = express.Router();

// Get messages with a peer
router.get("/:peerId", authMiddleware, async (req, res) => {
  try {
    const peerId = req.params.peerId;
    const myId = req.user._id;

    const msgs = await Message.find({
      $or: [
        { fromUserId: myId, toUserId: peerId },
        { fromUserId: peerId, toUserId: myId },
      ],
    }).sort({ createdAt: 1 });

    res.json({ messages: msgs });
  } catch (err) {
    console.error("Get messages error:", err);
    res.status(500).json({ error: "Failed to load messages" });
  }
});

// Send message to peer
router.post("/:peerId", authMiddleware, async (req, res) => {
  try {
    const peerId = req.params.peerId;
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: "Message required" });

    const msg = await Message.create({
      fromUserId: req.user._id,
      toUserId: peerId,
      content: content.trim(),
    });

    res.json({ message: msg });
  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ error: "Failed to send message" });
  }
});

export default router;   // <-- critical line