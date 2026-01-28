// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  about: { type: String, default: "Available", trim: true },
});

const User = mongoose.model("User", userSchema);

export default User;   // <-- this line is critical