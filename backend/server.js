const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/discussionDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error(err));

// ===== Models =====
const User = mongoose.model("User", new mongoose.Schema({
  username: { type: String, unique: true },
  password: String
}));

const Thread = mongoose.model("Thread", new mongoose.Schema({
  title: String,
  content: String,
  author: String,
  createdAt: { type: Date, default: Date.now },
  responses: [{
    author: String,
    content: String,
    createdAt: { type: Date, default: Date.now }
  }]
}));

// ===== Routes =====
// Register
app.post("/api/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashed });
    await user.save();
    res.json({ message: "User registered successfully!" });
  } catch (err) {
    res.status(400).json({ error: "Username already exists." });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ error: "User not found" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ error: "Invalid password" });

  res.json({ message: "Login successful" });
});

// Create thread
app.post("/api/threads", async (req, res) => {
  const { title, content, author } = req.body;
  const thread = new Thread({ title, content, author });
  await thread.save();
  res.json(thread);
});

// Get all threads
app.get("/api/threads", async (req, res) => {
  const threads = await Thread.find().sort({ createdAt: -1 });
  res.json(threads);
});

// Reply to thread
app.post("/api/threads/:id/responses", async (req, res) => {
  const { id } = req.params;
  const { author, content } = req.body;
  const thread = await Thread.findById(id);
  if (!thread) return res.status(404).json({ error: "Thread not found" });

  thread.responses.push({ author, content });
  await thread.save();
  res.json(thread);
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
