import express from "express";
import User from "../models/User.js";

const router = express.Router();

/* Get all users */
router.get("/", async (req, res) => {
  const users = await User.find();
  res.json({ users });
});

/* Update user profile */
router.put("/:username", async (req, res) => {
  const { about, avatar } = req.body;

  const user = await User.findOneAndUpdate(
    { username: req.params.username },
    { about, avatar },
    { new: true }
  );

  res.json({ user });
});

export default router;
