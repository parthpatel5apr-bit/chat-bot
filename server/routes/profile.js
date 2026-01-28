import express from "express";
import User from "../models/User.js";

const router = express.Router();

/* GET PROFILE */
router.get("/:username", async (req, res) => {
  try {
    const user = await User.findOne(
      { username: req.params.username },
      { password: 0 }
    );
    res.json(user);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

/* UPDATE PROFILE */
router.put("/:username", async (req, res) => {
  try {
    const { username, email } = req.body;

    const updated = await User.findOneAndUpdate(
      { username: req.params.username },
      { username, email },
      { new: true }
    );

    res.json(updated);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
