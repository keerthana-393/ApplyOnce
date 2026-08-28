const express = require("express");
const bcrypt = require("bcryptjs");
const Application = require("../models/Application");

const router = express.Router();

/* =========================
   ✅ ADD APPLICATION
   ========================= */
router.post("/add", async (req, res) => {
  try {
    const { appPassword } = req.body;

    // 🔐 Hash application password
    const hashedPassword = await bcrypt.hash(appPassword, 10);

    const app = new Application({
      ...req.body,
      appPassword: hashedPassword
    });

    await app.save();
    res.json({ message: "Application added successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   ✅ GET APPLICATIONS BY USER
   ========================= */
router.get("/:userId", async (req, res) => {
  try {
    const apps = await Application.find({ userId: req.params.userId });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   ✅ UPDATE STATUS ONLY
   ========================= */
router.put("/status/:id", async (req, res) => {
  try {
    await Application.findByIdAndUpdate(req.params.id, {
      status: req.body.status
    });
    res.json({ message: "Status updated" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   ✏️ EDIT FULL APPLICATION
   ========================= */
router.put("/edit/:id", async (req, res) => {
  try {
    await Application.findByIdAndUpdate(req.params.id, req.body);
    res.json({ message: "Application updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   🗑️ DELETE APPLICATION
   ========================= */
router.delete("/:id", async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: "Application deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
