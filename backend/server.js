const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const checkReminders = require("./reminderScheduler");

// 🤖 Job Analyzer route
const jobAnalyzerRoutes = require("./routes/jobAnalyzer");
const imageAnalyzerRoutes = require("./routes/imageAnalyzer");
const resumeAnalyzerRoutes = require("./routes/resumeAnalyzer");

const app = express();

// ======================
// MIDDLEWARES
// ======================
app.use(cors());
app.use(express.json());

// ======================
// MONGODB CONNECTION
// ======================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log("❌ MongoDB error:", err));

// ======================
// TEST ROUTE
// ======================
app.get("/", (req, res) => {
  res.send("ApplyOnce Backend Running");
});

// ======================
// ROUTES
// ======================

// 🔐 Authentication
app.use("/api/auth", require("./routes/auth"));

// 📋 Application Tracker
app.use("/api/applications", require("./routes/application"));

// 🤖 AI Job Analyzer
app.use("/api/job-analyzer", jobAnalyzerRoutes);
app.use("/api/image-analyzer", imageAnalyzerRoutes);
app.use("/api/resume-analyzer", resumeAnalyzerRoutes);

// ======================
// 🔔 REMINDER SCHEDULER
// ======================
// Runs every 1 hour
setInterval(() => {
  console.log("⏰ Checking application reminders...");
  checkReminders();
}, 1000 * 60 * 60);

// ======================
// SERVER START
// ======================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});