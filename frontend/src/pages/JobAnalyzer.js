import { useState } from "react";
import API from "../services/api";

function JobAnalyzer() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const analyzeJob = async () => {
    if (!url.trim()) {
      setError("Please enter a job URL.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await API.post("/job-analyzer/analyze", {
        url: url.trim(),
      });

      setResult(response.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to analyze this URL. Please check the link."
      );
    } finally {
      setLoading(false);
    }
  };

  const job = result?.job;

  return (
    <div style={styles.page}>

      {/* ================= HERO ================= */}

      <section style={styles.hero}>

        <div style={styles.badge}>
          ✨ AI POWERED JOB INTELLIGENCE
        </div>

        <h1 style={styles.title}>
          Understand Any Job.
          <br />
          <span style={styles.gradientText}>
            Apply Smarter.
          </span>
        </h1>

        <p style={styles.subtitle}>
          Paste a job posting URL and ApplyOnce automatically
          extracts important job information, skills,
          requirements and application links.
        </p>

        {/* SEARCH */}

        <div style={styles.searchBox}>

          <input
            type="url"
            value={url}
            placeholder="Paste a job posting URL..."
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                analyzeJob();
              }
            }}
            style={styles.urlInput}
          />

          <button
            onClick={analyzeJob}
            disabled={loading}
            style={styles.analyzeBtn}
          >
            {loading ? "Analyzing..." : "🔍 Analyze Job"}
          </button>

        </div>

        <p style={styles.example}>
          Example: company careers / LinkedIn / Indeed job URL
        </p>

      </section>

      {/* ================= ERROR ================= */}

      {error && (
        <div style={styles.error}>
          ❌ {error}
        </div>
      )}

      {/* ================= LOADING ================= */}

      {loading && (
        <div style={styles.loading}>

          <div style={styles.spinner}></div>

          <h3>Analyzing Job Posting...</h3>

          <p>
            Reading the webpage and extracting job information.
          </p>

        </div>
      )}

      {/* ================= RESULTS ================= */}

      {result?.success && job && (

        <div style={styles.results}>

          {/* JOB HEADER */}

          <div style={styles.jobHeader}>

            <div>

              <span style={styles.smallLabel}>
                JOB OPPORTUNITY
              </span>

              <h2 style={styles.jobTitle}>
                {job.title || "Job Title Not Detected"}
              </h2>

              <p style={styles.company}>
                🏢 {job.company || "Company Not Detected"}
              </p>

            </div>

            {result.applicationUrl && (

              <a
                href={result.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.applyButton}
              >
                🚀 Apply Now
              </a>

            )}

          </div>

          {/* ================= QUICK INFO ================= */}

          <div style={styles.infoGrid}>

            <InfoCard
              icon="📍"
              label="Location"
              value={job.location}
            />

            <InfoCard
              icon="💼"
              label="Employment"
              value={job.employmentType}
            />

            <InfoCard
              icon="⏳"
              label="Experience"
              value={job.experience}
            />

            <InfoCard
              icon="💰"
              label="Salary"
              value={
                Array.isArray(job.salary)
                  ? job.salary.join(", ")
                  : job.salary
              }
            />

          </div>

          {/* ================= TWO COLUMN ================= */}

          <div style={styles.twoColumn}>

            {/* LEFT */}

            <div>

              {/* DESCRIPTION */}

              <section style={styles.card}>

                <h3 style={styles.sectionTitle}>
                  📄 Job Description
                </h3>

                <p style={styles.description}>
                  {job.description ||
                    "No detailed description was detected."}
                </p>

              </section>

              {/* SKILLS */}

              <section style={styles.card}>

                <h3 style={styles.sectionTitle}>
                  🛠️ Required Skills
                </h3>

                {job.skills?.length > 0 ? (

                  <div style={styles.skills}>

                    {job.skills.map((skill, index) => (

                      <span
                        key={index}
                        style={styles.skill}
                      >
                        {skill}
                      </span>

                    ))}

                  </div>

                ) : (

                  <p style={styles.muted}>
                    No specific skills detected.
                  </p>

                )}

              </section>

            </div>

            {/* RIGHT */}

            <div>

              {/* REQUIREMENTS */}

              <section style={styles.card}>

                <h3 style={styles.sectionTitle}>
                  🎓 Requirements
                </h3>

                {job.requirements?.length > 0 ? (

                  <ul style={styles.requirements}>

                    {job.requirements.map(
                      (requirement, index) => (

                        <li key={index}>
                          {requirement}
                        </li>

                      )
                    )}

                  </ul>

                ) : (

                  <p style={styles.muted}>
                    No detailed requirements detected.
                  </p>

                )}

              </section>

              {/* CATEGORY */}

              <section style={styles.card}>

                <h3 style={styles.sectionTitle}>
                  📂 Job Category
                </h3>

                <div style={styles.category}>
                  {job.category || "Other"}
                </div>

              </section>

            </div>

          </div>

          {/* ================= APPLICATION ================= */}

          <section style={styles.applicationCard}>

            <div>

              <span style={styles.applicationIcon}>
                🚀
              </span>

              <div>

                <h3>
                  Ready to Apply?
                </h3>

                <p>
                  Apply directly through the application
                  link detected from this job posting.
                </p>

              </div>

            </div>

            {result.applicationUrl ? (

              <a
                href={result.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.applyButton}
              >
                Apply Now →
              </a>

            ) : (

              <a
                href={result.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.secondaryButton}
              >
                Open Job Page
              </a>

            )}

          </section>

          {/* ================= LINKS ================= */}

          {result.applicationLinks?.length > 0 && (

            <section style={styles.card}>

              <h3 style={styles.sectionTitle}>
                🔗 Application Links Found
              </h3>

              {result.applicationLinks.map(
                (link, index) => (

                  <a
                    key={index}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.link}
                  >
                    {link}
                  </a>

                )
              )}

            </section>

          )}

          {/* SOURCE */}

          <div style={styles.source}>

            <strong>
              Analyzed Source
            </strong>

            <a
              href={result.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {result.sourceUrl}
            </a>

          </div>

        </div>

      )}

    </div>
  );
}


/* ================= INFO CARD ================= */

function InfoCard({ icon, label, value }) {

  return (
    <div style={styles.infoCard}>

      <div style={styles.infoIcon}>
        {icon}
      </div>

      <div>

        <span style={styles.infoLabel}>
          {label}
        </span>

        <strong style={styles.infoValue}>
          {value || "Not Detected"}
        </strong>

      </div>

    </div>
  );
}


/* ================= STYLES ================= */

const styles = {

  page: {
    minHeight: "100vh",
    padding: "50px 20px 100px",
    background:
      "linear-gradient(135deg,#f8f7ff,#eef2ff,#f8fafc)",
  },

  hero: {
    maxWidth: "900px",
    margin: "0 auto",
    textAlign: "center",
  },

  badge: {
    display: "inline-block",
    padding: "8px 18px",
    borderRadius: "30px",
    background: "#ede9fe",
    color: "#6d4aff",
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "1px",
    marginBottom: "20px",
  },

  title: {
    fontSize: "46px",
    lineHeight: "1.15",
    margin: "0 0 20px",
    color: "#111827",
  },

  gradientText: {
    color: "#5b4de8",
  },

  subtitle: {
    maxWidth: "700px",
    margin: "0 auto 30px",
    color: "#64748b",
    fontSize: "16px",
    lineHeight: "1.7",
  },

  searchBox: {
    display: "flex",
    gap: "10px",
    padding: "10px",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    boxShadow: "0 15px 40px rgba(15,23,42,.10)",
  },

  urlInput: {
    flex: 1,
    border: "none",
    outline: "none",
    padding: "15px",
    fontSize: "15px",
    minWidth: 0,
  },

  analyzeBtn: {
    border: "none",
    borderRadius: "10px",
    padding: "0 25px",
    background: "#5b4de8",
    color: "white",
    fontWeight: "700",
  },

  example: {
    fontSize: "12px",
    color: "#94a3b8",
  },

  error: {
    maxWidth: "900px",
    margin: "30px auto",
    padding: "15px",
    background: "#fee2e2",
    color: "#b91c1c",
    borderRadius: "10px",
  },

  loading: {
    maxWidth: "700px",
    margin: "40px auto",
    padding: "40px",
    background: "white",
    textAlign: "center",
    borderRadius: "18px",
  },

  spinner: {
    width: "35px",
    height: "35px",
    border: "4px solid #e5e7eb",
    borderTop: "4px solid #5b4de8",
    borderRadius: "50%",
    margin: "0 auto 20px",
    animation: "spin 1s linear infinite",
  },

  results: {
    maxWidth: "1100px",
    margin: "50px auto",
  },

  jobHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    background: "white",
    padding: "30px",
    borderRadius: "20px",
    marginBottom: "20px",
    boxShadow: "0 10px 30px rgba(15,23,42,.07)",
  },

  smallLabel: {
    color: "#6366f1",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1px",
  },

  jobTitle: {
    margin: "8px 0",
    fontSize: "30px",
    color: "#111827",
  },

  company: {
    color: "#64748b",
  },

  applyButton: {
    display: "inline-block",
    padding: "13px 22px",
    background: "#16a34a",
    color: "white",
    textDecoration: "none",
    borderRadius: "10px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(200px,1fr))",
    gap: "15px",
    marginBottom: "20px",
  },

  infoCard: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    background: "white",
    padding: "18px",
    borderRadius: "14px",
    boxShadow: "0 8px 25px rgba(15,23,42,.05)",
  },

  infoIcon: {
    fontSize: "22px",
  },

  infoLabel: {
    display: "block",
    fontSize: "11px",
    color: "#94a3b8",
    marginBottom: "4px",
  },

  infoValue: {
    display: "block",
    fontSize: "14px",
    color: "#334155",
  },

  twoColumn: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(320px,1fr))",
    gap: "20px",
  },

  card: {
    background: "white",
    padding: "25px",
    borderRadius: "18px",
    marginBottom: "20px",
    boxShadow: "0 8px 25px rgba(15,23,42,.06)",
    border: "1px solid #e5e7eb",
  },

  sectionTitle: {
    marginTop: 0,
    color: "#111827",
  },

  description: {
    color: "#64748b",
    lineHeight: "1.8",
  },

  skills: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },

  skill: {
    background: "#eef2ff",
    color: "#4f46e5",
    padding: "8px 12px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
  },

  requirements: {
    paddingLeft: "20px",
    color: "#475569",
    lineHeight: "1.8",
  },

  category: {
    display: "inline-block",
    background: "#f1f5f9",
    padding: "10px 15px",
    borderRadius: "10px",
    color: "#475569",
    fontWeight: "600",
  },

  muted: {
    color: "#94a3b8",
  },

  applicationCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    background:
      "linear-gradient(135deg,#312e81,#5b4de8)",
    color: "white",
    padding: "30px",
    borderRadius: "20px",
    marginBottom: "20px",
  },

  applicationIcon: {
    fontSize: "30px",
    marginRight: "15px",
  },

  secondaryButton: {
    background: "white",
    color: "#4f46e5",
    padding: "12px 20px",
    borderRadius: "9px",
    textDecoration: "none",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },

  link: {
    display: "block",
    marginBottom: "10px",
    color: "#4f46e5",
    wordBreak: "break-all",
  },

  source: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    background: "#f8fafc",
    padding: "20px",
    borderRadius: "12px",
    fontSize: "13px",
    wordBreak: "break-all",
  },
};

export default JobAnalyzer;