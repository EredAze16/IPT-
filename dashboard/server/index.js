const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 1337;

// =========================
// MIDDLEWARE
// =========================
app.use(cors());
app.use(express.json());

// DEBUG LOGGER
app.use((req, res, next) => {
  console.log(`➡️  ${req.method} ${req.url}`);
  next();
});

// =========================
// MONGODB CONNECTION
// =========================
mongoose
  .connect("mongodb://127.0.0.1:27017/mydb")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err.message));

// =========================
// MODELS
// =========================

// userdata collection
const User = mongoose.model(
  "User",
  new mongoose.Schema({
    id: Number,
    name: String,
    email: String,
    password: String,
  }),
  "userdata"
);

// studentdata collection
const Student = mongoose.model(
  "Student",
  new mongoose.Schema({
    id: String,
    firstName: String,
    middleName: String,
    lastName: String,
    course: String,
    year: Number,
    photo: String,
  }),
  "studentdata"
);

// =========================
// FILE UPLOAD (Multer)
// =========================
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// Serve uploaded images
app.use("/uploads", express.static(uploadsDir));

// =========================
// ROOT
// =========================
app.get("/", (req, res) => {
  res.send("🚀 Backend is running successfully");
});

// =========================
// AUTH ROUTES
// =========================

// LOGIN
app.post("/login", async (req, res) => {
  console.log("🔐 LOGIN REQUEST:", req.body);
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ email: email.trim() });
    if (!user) return res.status(401).json({ message: "User not found" });
    if (user.password !== password)
      return res.status(401).json({ message: "Incorrect password" });

    return res.json({
      message: "Login successful",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("❌ Login Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// =========================
// USER ROUTES → userdata
// =========================

// GET all users
app.get("/users", async (req, res) => {
  try {
    const users = await User.find({}, "-password"); // hide passwords
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// ADD user → goes to userdata
app.post("/add-user-db", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields required" });

    const exists = await User.findOne({ email: email.trim() });
    if (exists)
      return res.status(409).json({ message: "Email already exists" });

    // Auto-increment id
    const last = await User.findOne().sort({ id: -1 });
    const newId = last && last.id ? last.id + 1 : 1;

    const user = new User({ id: newId, name, email, password });
    await user.save();
    res.json({ message: "User added", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add user" });
  }
});

// UPDATE user
app.put("/edit-user-db/:id", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const update = { name, email };
    if (password) update.password = password;

    const user = await User.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User updated", user });
  } catch (err) {
    res.status(500).json({ message: "Failed to update user" });
  }
});

// DELETE user
app.delete("/delete-user-db/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete user" });
  }
});

// =========================
// STUDENT ROUTES → studentdata
// =========================

// GET all students
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch students" });
  }
});

// ADD student → goes to studentdata
app.post("/add-student", upload.single("photo"), async (req, res) => {
  try {
    const { id, firstName, middleName, lastName, course, year } = req.body;
    if (!id || !firstName || !lastName)
      return res.status(400).json({ message: "ID, First Name, Last Name required" });

    const exists = await Student.findOne({ id });
    if (exists)
      return res.status(409).json({ message: "Student ID already exists" });

    const student = new Student({
      id,
      firstName,
      middleName: middleName || "",
      lastName,
      course: course || "",
      year: year || null,
      photo: req.file ? req.file.filename : "",
    });
    await student.save();
    res.json({ message: "Student added", student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add student" });
  }
});

// UPDATE student
app.put("/edit-student/:id", upload.single("photo"), async (req, res) => {
  try {
    const { firstName, middleName, lastName, course, year } = req.body;
    const update = { firstName, middleName, lastName, course, year };

    if (req.file) {
      // Delete old photo
      const existing = await Student.findById(req.params.id);
      if (existing && existing.photo) {
        const oldPath = path.join(uploadsDir, existing.photo);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      update.photo = req.file.filename;
    }

    const student = await Student.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });
    if (!student)
      return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student updated", student });
  } catch (err) {
    res.status(500).json({ message: "Failed to update student" });
  }
});

// DELETE student
app.delete("/delete-student/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student)
      return res.status(404).json({ message: "Student not found" });

    // Delete photo file
    if (student.photo) {
      const photoPath = path.join(uploadsDir, student.photo);
      if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath);
    }
    res.json({ message: "Student deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete student" });
  }
});

// =========================
// 404 HANDLER
// =========================
app.use((req, res) => {
  console.log("❌ Route not found:", req.url);
  res.status(404).json({ message: "Route not found" });
});

// =========================
// START SERVER
// =========================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});