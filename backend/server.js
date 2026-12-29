const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const mongoose = require("mongoose");
const Todo = require("./models/Todo");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

// CORS middleware - taaki React (localhost:5173) backend (localhost:5000) ko call kar sake
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// JSON body padhne ke liye middleware
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.json({ message: "To-Do Backend chal raha hai (MongoDB connected)!" });
});

// 1. GET /todos - MongoDB se saare kaam lao
app.get("/todos", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: "Todos laane me error aaya" });
  }
});

// 2. POST /todos - MongoDB me naya kaam save karo
app.post("/todos", async (req, res) => {
  try {
    const { title } = req.body || {};

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "title dena zaroori hai" });
    }

    const newTodo = await Todo.create({
      title: title.trim(),
    });

    res.status(201).json(newTodo);
  } catch (err) {
    res.status(500).json({ error: "Todo save karne me error aaya" });
  }
});

// 3. PUT /todos/:id - MongoDB me kaam complete ya update karo
app.put("/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid todo id" });
    }

    const todo = await Todo.findById(id);
    if (!todo) {
      return res.status(404).json({ error: "Todo nahi mila" });
    }

    const body = req.body || {};

    if (typeof body.completed === "boolean") {
      todo.completed = body.completed;
    } else {
      todo.completed = !todo.completed;
    }

    if (typeof body.title === "string" && body.title.trim()) {
      todo.title = body.title.trim();
    }

    await todo.save();
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: "Todo update karne me error aaya" });
  }
});

// 4. DELETE /todos/:id - MongoDB se kaam delete karo
app.delete("/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid todo id" });
    }

    const deletedTodo = await Todo.findByIdAndDelete(id);
    if (!deletedTodo) {
      return res.status(404).json({ error: "Todo nahi mila" });
    }

    res.json({
      message: "Todo delete ho gaya",
      todo: deletedTodo,
    });
  } catch (err) {
    res.status(500).json({ error: "Todo delete karne me error aaya" });
  }
});

// Pehle MongoDB se connect karo, fir server start karo
async function startServer() {
  if (!MONGO_URI) {
    console.error("Error: backend/.env me MONGODB_URI nahi mila!");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI, { dbName: "todoapp" });
    console.log("MongoDB Atlas connect ho gaya! (Database: todoapp)");

    app.listen(PORT, () => {
      console.log(`Server chal raha hai: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
}

startServer();
