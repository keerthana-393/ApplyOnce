const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const checkReminders = require("./reminderScheduler"); // 🔔 reminder logic

const app = express();

// ======================
// MIDDLEWARES
// ======================
app.use(cors());
app.use(express.json());

// ======================
// MONGODB CONNECTION
// ======================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.log("❌ MongoDB error:", err));

// ======================
// TEST ROUTE
// ======================
app.get("/", (req, res) => {
  res.send("ApplyOnce Backend Running");
});

// ======================
// ROUTES
// ======================
app.use("/api/auth", require("./routes/auth"));
app.use("/api/applications", require("./routes/application"));

// ======================
// 🔔 REMINDER SCHEDULER (CRON-LIKE)
// ======================
// Runs every 1 hour
setInterval(() => {
  console.log("⏰ Checking application reminders...");
  checkReminders();
}, 1000 * 60 * 60); // 1 hour

// ======================
// SERVER START
// ======================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
