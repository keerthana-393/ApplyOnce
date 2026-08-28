import { useState } from "react";
import API from "../services/api";
import { toast } from "react-toastify";

function AddApplication({ userId, refresh }) {
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [type, setType] = useState("");
  const [dateApplied, setDateApplied] = useState("");
  const [notes, setNotes] = useState("");

  // 🔐 Username & Password
  const [appUsername, setAppUsername] = useState("");
  const [appPassword, setAppPassword] = useState("");

  // 👁️ Show / Hide password
  const [showPassword, setShowPassword] = useState(false);

  // 🔔 REMINDER SYSTEM (PROFESSIONAL)
  const [reminderDate, setReminderDate] = useState("");

  const companies = [
    "Google","Amazon","Microsoft","Infosys","TCS","Accenture",
    "Wipro","Deloitte","IBM","Startup","University",
    "Government Portal","Other"
  ];

  const addApp = async () => {
    if (
      !companyName ||
      !role ||
      !type ||
      !dateApplied ||
      !appUsername ||
      !appPassword
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    if (appPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    try {
      await API.post("/applications/add", {
        companyName,
        role,
        type,
        dateApplied,
        notes,
        appUsername,
        appPassword,
        status: "Applied",
        userId,

        // 🔔 REMINDER DATA
        reminderDate,
        reminderInterval: 2 // every 2 days (professional default)
      });

      toast.success("Application added successfully 🎉");

      const res = await API.get(`/applications/${userId}`);
      refresh(res.data);

      // 🔁 RESET FORM
      setCompanyName("");
      setRole("");
      setType("");
      setDateApplied("");
      setNotes("");
      setAppUsername("");
      setAppPassword("");
      setShowPassword(false);
      setReminderDate("");

    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    }
  };

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Add Application</h3>

      {/* Company */}
      <select
        value={companyName}
        onChange={e => setCompanyName(e.target.value)}
        style={styles.input}
      >
        <option value="">Select Company / Organization</option>
        {companies.map(c => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      {/* Role */}
      <input
        placeholder="Role (e.g. Software Intern)"
        value={role}
        onChange={e => setRole(e.target.value)}
        style={styles.input}
      />

      {/* Application Type */}
      <select
        value={type}
        onChange={e => setType(e.target.value)}
        style={styles.input}
      >
        <option value="">Select Application Type</option>
        <option value="Internship">Internship</option>
        <option value="Summer Internship">Summer Internship</option>
        <option value="Full-Time Job">Full-Time Job</option>
        <option value="Scholarship">Scholarship</option>
        <option value="Apprenticeship">Apprenticeship</option>
        <option value="Fellowship">Fellowship</option>
      </select>

      {/* Date Applied */}
      <input
        type="date"
        value={dateApplied}
        onChange={e => setDateApplied(e.target.value)}
        style={styles.input}
      />

      {/* 🔔 Reminder Date */}
      <p style={styles.reminderLabel}>
        🔔 Follow-up Reminder (every 2 days)
      </p>
      <input
        type="date"
        value={reminderDate}
        onChange={e => setReminderDate(e.target.value)}
        style={styles.input}
      />

      {/* 📋 Username with Copy */}
      <div style={styles.usernameWrapper}>
        <input
          placeholder="Application Username / Email"
          value={appUsername}
          onChange={e => setAppUsername(e.target.value)}
          style={styles.usernameInput}
        />
        <span
          style={styles.copy}
          onClick={() => {
            if (!appUsername) {
              toast.error("No username to copy");
              return;
            }
            navigator.clipboard.writeText(appUsername);
            toast.success("Username copied 📋");
          }}
        >
          📋
        </span>
      </div>

      {/* 👁️ Password with Show / Hide */}
      <div style={styles.passwordWrapper}>
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Application Password"
          value={appPassword}
          onChange={e => setAppPassword(e.target.value)}
          style={styles.passwordInput}
        />
        <span
          style={styles.eye}
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? "🙈" : "👁️"}
        </span>
      </div>

      {/* Notes */}
      <textarea
        placeholder="Notes / Remarks (e.g. HR call done, interview on 15th)"
        value={notes}
        onChange={e => setNotes(e.target.value)}
        style={styles.textarea}
      />

      <button onClick={addApp} style={styles.button}>
        Add Application
      </button>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: "white",
    padding: "20px",
    marginBottom: "25px",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
  },
  title: {
    marginBottom: "15px"
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    borderRadius: "6px",
    border: "1px solid #cbd5f5"
  },
  textarea: {
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    borderRadius: "6px",
    border: "1px solid #cbd5f5",
    minHeight: "70px"
  },

  reminderLabel: {
    fontSize: "13px",
    color: "#64748b",
    marginBottom: "4px"
  },

  /* 📋 Username copy */
  usernameWrapper: {
    position: "relative",
    marginBottom: "12px"
  },
  usernameInput: {
    width: "100%",
    padding: "10px",
    paddingRight: "40px",
    borderRadius: "6px",
    border: "1px solid #cbd5f5"
  },
  copy: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
    fontSize: "18px"
  },

  /* 👁️ Password */
  passwordWrapper: {
    position: "relative",
    marginBottom: "12px"
  },
  passwordInput: {
    width: "100%",
    padding: "10px",
    paddingRight: "40px",
    borderRadius: "6px",
    border: "1px solid #cbd5f5"
  },
  eye: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
    fontSize: "18px"
  },

  button: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold"
  }
};

export default AddApplication;
