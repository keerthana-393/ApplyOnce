const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    // 🔑 USER
    userId: {
      type: String,
      required: true
    },

    // 🏢 APPLICATION DETAILS
    companyName: {
      type: String,
      required: true
    },
    role: {
      type: String,
      required: true
    },
    type: {
      type: String,
      required: true
    },
    dateApplied: {
      type: Date,
      required: true
    },

    // 📌 STATUS
    status: {
      type: String,
      default: "Applied"
    },

    // 📝 NOTES
    notes: {
      type: String
    },

    // 🔐 APPLICATION LOGIN DETAILS
    appUsername: {
      type: String
    },
    appPassword: {
      type: String // already hashed in backend
    },

    // 🔔 REMINDER SYSTEM (PROFESSIONAL)
    reminderDate: {
      type: Date // starting date for reminder
    },

    reminderInterval: {
      type: Number,
      default: 2 // 🔁 every 2 days
    },

    lastNotifiedAt: {
      type: Date // prevents duplicate notifications
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
