import express from "express";
import Group from "../models/Group.js";

const router = express.Router();

/* GET ALL GROUPS */
router.get("/", async (req, res) => {
  const groups = await Group.find();
  res.json({ groups });
});

/* CREATE GROUP */
router.post("/", async (req, res) => {
  const { name, members } = req.body;

  const group = new Group({
    name,
    members,
  });

  await group.save();
  res.json({ group });
});

/* ✅ UPDATE GROUP NAME + ADD MEMBERS */
router.put("/update", async (req, res) => {
  const { oldName, newName, addMembers } = req.body;

  const group = await Group.findOne({ name: oldName });
  if (!group) {
    return res.status(404).json({ message: "Group not found" });
  }

  // update name
  group.name = newName;

  // add new members (no duplicates)
  group.members = [...new Set([...group.members, ...addMembers])];

  await group.save();
  res.json({ success: true });
});

export default router;
