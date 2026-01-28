import mongoose from "mongoose"

const messageSchema = new mongoose.Schema({
  room: { type: String, required: true },
  sender: { type: String, required: true },
  text: { type: String, required: true },
  time: { type: String, required: true },
});

export const Message = mongoose.model("Message", messageSchema);