//seedUser.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const defaultUsers = [
  "Tarun",
  "+91 816 019 4083",
  "Aarav Patel",
  "Pumpi",
  "Shivam"
];

const seedUsers = async () => {
  for (const name of defaultUsers) {
    const exists = await User.findOne({ username: name });
    if (!exists) {
      const hashed = await bcrypt.hash("123456", 10);
      await User.create({ username: name, password: hashed });
    }
  }
};

export default seedUsers;
