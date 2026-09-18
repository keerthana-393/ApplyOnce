import { useState } from "react";
import API from "../services/api";

function ResumeAnalyzer() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // ========================================
  // FILE SELECTION
  // ========================================

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a PDF or DOCX resume.");
      setResume(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume size must be less than 5 MB.");
      setResume(null);
      return;
    }

    setResume(file);
    setResult(null);
    setError("");
  };

  // ========================================
  // ANALYZE RESUME
  // ========================================

  const analyzeResume = async () => {
    if (!resume) {
      setError("Please upload your resume first.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await API.post(
        "/resume-analyzer/analyze",
        formData
      );

      console.log("Resume Analysis:", response.data);

      setResult(response.data);
    } catch (err) {
      console.error("Resume Analyzer Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to analyze your resume."
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // RESET
  // ========================================

  const resetAnalyzer = () => {
    setResume(null);
    setResult(null);
    setError("");
  };

  const analysis = result?.resumeAnalysis;

  // ========================================
  // UI
  // ========================================

  return (
    <div style={styles.page}>

      {/* ========================================
          HERO
      ======================================== */}

      <div style={styles.hero}>

        <div style={styles.badge}>
          📄 AI RESUME ANALYZER
        </div>

        <h1 style={styles.title}>
          Analyze Your Resume
          <br />
          <span style={styles.gradientText}>
            Before You Apply
          </span>
        </h1>

        <p style={styles.subtitle}>
          Upload your resume and let ApplyOnce analyze
          your skills, education, experience, projects,
          certifications and ATS readiness.
        </p>

      </div>


      {/* ========================================
          UPLOAD CARD
      ======================================== */}

      {!result && !loading && (
        <div style={styles.uploadCard}>

          <div style={styles.uploadIcon}>
            📄
          </div>

          <h2 style={styles.uploadTitle}>
            Upload Your Resume
          </h2>

          <p style={styles.uploadDescription}>
            Supported formats: PDF and DOCX
            <br />
            Maximum file size: 5 MB
          </p>

          <label style={styles.chooseButton}>

            📁 Choose Resume

            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />

          </label>


          {/* SELECTED FILE */}

          {resume && (
            <div style={styles.fileBox}>

              <div style={styles.fileIcon}>
                📄
              </div>

              <div style={styles.fileInfo}>

                <strong>
                  {resume.name}
                </strong>

                <span>
                  {(resume.size / 1024 / 1024).toFixed(2)} MB
                </span>

              </div>

            </div>
          )}


          {/* ANALYZE BUTTON */}

          {resume && (
            <button
              onClick={analyzeResume}
              style={styles.analyzeButton}
            >
              ✨ Analyze My Resume
            </button>
          )}

        </div>
      )}


      {/* ========================================
          ERROR
      ======================================== */}

      {error && (
        <div style={styles.error}>
          ❌ {error}
        </div>
      )}


      {/* ========================================
          LOADING
      ======================================== */}

      {loading && (
        <div style={styles.loadingCard}>

          <div style={styles.spinner}></div>

          <h3>
            AI is analyzing your resume...
          </h3>

          <p>
            Extracting skills, education, projects,
            experience and ATS information.
          </p>

        </div>
      )}


      {/* ========================================
          RESULTS
      ======================================== */}

      {result?.success && analysis && (

        <div style={styles.results}>

          {/* ========================================
              RESULT HEADER
          ======================================== */}

          <div style={styles.resultTop}>

            <div>

              <div style={styles.resultBadge}>
                ✅ ANALYSIS COMPLETE
              </div>

              <h2 style={styles.resultTitle}>
                Resume Analysis
              </h2>

              <p style={styles.fileName}>
                📄 {analysis.fileName}
              </p>

            </div>

            <button
              onClick={resetAnalyzer}
              style={styles.newAnalysisButton}
            >
              ↻ Analyze Another
            </button>

          </div>


          {/* ========================================
              ATS SCORE
          ======================================== */}

          <div style={styles.scoreCard}>

            <div>

              <span style={styles.sectionLabel}>
                ATS READINESS SCORE
              </span>

              <h2 style={styles.score}>
                {analysis.atsScore}
                <span style={styles.scoreOut}>
                  /100
                </span>
              </h2>

              <p style={styles.scoreText}>

                {analysis.atsScore >= 80
                  ? "Excellent ATS readiness."
                  : analysis.atsScore >= 60
                  ? "Good ATS readiness with room for improvement."
                  : "Your resume needs some improvements."}

              </p>

            </div>

            <div
              style={{
                ...styles.scoreCircle,
                borderColor:
                  analysis.atsScore >= 80
                    ? "#16a34a"
                    : analysis.atsScore >= 60
                    ? "#f59e0b"
                    : "#ef4444",
              }}
            >

              <span>
                {analysis.atsScore}
              </span>

              <small>
                ATS
              </small>

            </div>

          </div>


          {/* ========================================
              CONTACT INFORMATION
          ======================================== */}

          <div style={styles.card}>

            <h3 style={styles.cardTitle}>
              📞 Contact Information
            </h3>

            <div style={styles.twoColumns}>

              <div style={styles.infoItem}>

                <span style={styles.label}>
                  Email
                </span>

                <strong>
                  {analysis.contact?.email ||
                    "Not Detected"}
                </strong>

              </div>


              <div style={styles.infoItem}>

                <span style={styles.label}>
                  Phone
                </span>

                <strong>
                  {analysis.contact?.phone ||
                    "Not Detected"}
                </strong>

              </div>

            </div>

          </div>


          {/* ========================================
              TECHNICAL SKILLS
          ======================================== */}

          <div style={styles.card}>

            <h3 style={styles.cardTitle}>
              🛠️ Technical Skills
            </h3>

            {analysis.skills?.length > 0 ? (

              <div style={styles.tags}>

                {analysis.skills.map(
                  (skill, index) => (

                    <span
                      key={index}
                      style={styles.tag}
                    >
                      {skill}
                    </span>

                  )
                )}

              </div>

            ) : (

              <p style={styles.empty}>
                No skills detected.
              </p>

            )}

          </div>


          {/* ========================================
              EDUCATION
          ======================================== */}

          <div style={styles.card}>

            <h3 style={styles.cardTitle}>
              🎓 Education
            </h3>

            {analysis.education?.length > 0 ? (

              <div style={styles.list}>

                {analysis.education.map(
                  (education, index) => (

                    <div
                      key={index}
                      style={styles.listItem}
                    >
                      ✓ {education}
                    </div>

                  )
                )}

              </div>

            ) : (

              <p style={styles.empty}>
                Education not detected.
              </p>

            )}

          </div>


          {/* ========================================
              EXPERIENCE / INTERNSHIPS
          ======================================== */}

          <div style={styles.card}>

            <h3 style={styles.cardTitle}>
              💼 Experience & Internships
            </h3>

            {analysis.internships?.length > 0 ? (

              <div style={styles.experienceList}>

                {analysis.internships.map(
                  (item, index) => (

                    <div
                      key={index}
                      style={styles.experienceItem}
                    >

                      <div style={styles.timelineDot}>
                        ●
                      </div>

                      <div>

                        <strong>
                          {item
                            .replace("•", "")
                            .trim()}
                        </strong>

                      </div>

                    </div>

                  )
                )}

              </div>

            ) : (

              <p style={styles.empty}>
                Experience not detected.
              </p>

            )}

          </div>


          {/* ========================================
              EXPERIENCE DURATION
          ======================================== */}

          <div style={styles.card}>

            <h3 style={styles.cardTitle}>
              ⏳ Experience Duration
            </h3>

            <div style={styles.experienceDuration}>

              {analysis.experience &&
              analysis.experience !== "Not Specified"
                ? analysis.experience
                : "Not Specified"}

            </div>

          </div>


          {/* ========================================
              PROJECTS
          ======================================== */}

          <div style={styles.card}>

            <h3 style={styles.cardTitle}>
              🚀 Projects
            </h3>

            {analysis.projects?.length > 0 ? (

              <div style={styles.projectGrid}>

                {analysis.projects.map(
                  (project, index) => (

                    <div
                      key={index}
                      style={styles.projectCard}
                    >

                      <div style={styles.projectNumber}>
                        {index + 1}
                      </div>

                      <div>

                        <h4 style={styles.projectTitle}>
                          {project}
                        </h4>

                        <p style={styles.projectDescription}>
                          Project detected from resume
                          content.
                        </p>

                      </div>

                    </div>

                  )
                )}

              </div>

            ) : (

              <p style={styles.empty}>
                No projects detected.
              </p>

            )}

          </div>


          {/* ========================================
              CERTIFICATIONS
          ======================================== */}

          <div style={styles.card}>

            <h3 style={styles.cardTitle}>
              🏆 Certifications & Achievements
            </h3>

            {analysis.certifications?.length > 0 ? (

              <div style={styles.list}>

                {analysis.certifications.map(
                  (certificate, index) => (

                    <div
                      key={index}
                      style={styles.listItem}
                    >
                      ✓{" "}
                      {certificate.replace(
                        /^•\s*/,
                        ""
                      )}
                    </div>

                  )
                )}

              </div>

            ) : (

              <p style={styles.empty}>
                No certifications detected.
              </p>

            )}

          </div>


          {/* ========================================
              SUMMARY
          ======================================== */}

          {analysis.summary &&
            analysis.summary !== "Not Detected" && (

              <div style={styles.card}>

                <h3 style={styles.cardTitle}>
                  📝 Resume Summary
                </h3>

                <p style={styles.summary}>
                  {analysis.summary}
                </p>

              </div>

            )}


          {/* ========================================
              ATS SUGGESTIONS
          ======================================== */}

          <div style={styles.suggestionCard}>

            <h3 style={styles.cardTitle}>
              💡 ATS Suggestions
            </h3>

            {analysis.suggestions?.length > 0 ? (

              analysis.suggestions.map(
                (suggestion, index) => (

                  <div
                    key={index}
                    style={styles.suggestion}
                  >

                    <span>
                      ✓
                    </span>

                    <p style={styles.suggestionText}>
  {suggestion}
</p>

                  </div>

                )
              )

            ) : (

              <div style={styles.suggestion}>

                <span>
                  ✓
                </span>

                <p>
                  Your resume contains strong core
                  sections. Continue tailoring keywords
                  to each job description.
                </p>

              </div>

            )}

          </div>


          {/* ========================================
              EXTRACTED TEXT
          ======================================== */}

          <div style={styles.card}>

            <div style={styles.extractedHeader}>

              <h3 style={styles.cardTitle}>
                📄 Extracted Resume Text
              </h3>

              <span style={styles.ocrBadge}>
                TEXT EXTRACTION
              </span>

            </div>

            <div style={styles.extractedText}>
              {analysis.extractedText}
            </div>

          </div>


          {/* ========================================
              ANALYZE ANOTHER
          ======================================== */}

          <div style={styles.bottomAction}>

            <button
              onClick={resetAnalyzer}
              style={styles.bottomButton}
            >
              📄 Analyze Another Resume
            </button>

          </div>

        </div>

      )}

    </div>
  );
}


// ========================================
// STYLES
// ========================================

const styles = {

  page: {
    minHeight: "100vh",
    padding: "55px 20px 90px",
    background:
      "linear-gradient(135deg,#f8f7ff,#eef2ff,#f8fafc)",
  },

  hero: {
    maxWidth: "850px",
    margin: "0 auto 40px",
    textAlign: "center",
  },

  badge: {
    display: "inline-block",
    background: "#e0e7ff",
    color: "#4338ca",
    padding: "8px 17px",
    borderRadius: "30px",
    fontSize: "12px",
    fontWeight: "800",
    letterSpacing: "1px",
  },

  title: {
    fontSize: "42px",
    lineHeight: "1.15",
    margin: "18px 0 15px",
    color: "#111827",
  },

  gradientText: {
    color: "#4f46e5",
  },

  subtitle: {
    maxWidth: "700px",
    margin: "0 auto",
    color: "#64748b",
    fontSize: "16px",
    lineHeight: "1.7",
  },

  uploadCard: {
    maxWidth: "720px",
    margin: "0 auto",
    background: "#ffffff",
    padding: "45px",
    borderRadius: "22px",
    textAlign: "center",
    boxShadow:
      "0 18px 45px rgba(15,23,42,0.09)",
    border: "1px solid #e5e7eb",
  },

  uploadIcon: {
    fontSize: "50px",
  },

  uploadTitle: {
    margin: "15px 0 8px",
    color: "#111827",
  },

  uploadDescription: {
    color: "#64748b",
    lineHeight: "1.6",
  },

  chooseButton: {
    display: "inline-block",
    marginTop: "20px",
    background: "#4f46e5",
    color: "#ffffff",
    padding: "13px 24px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "700",
  },

  fileBox: {
    marginTop: "25px",
    padding: "15px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    gap: "13px",
    textAlign: "left",
  },

  fileIcon: {
    fontSize: "30px",
  },

  fileInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    overflow: "hidden",
  },

  analyzeButton: {
    marginTop: "25px",
    width: "100%",
    border: "none",
    background:
      "linear-gradient(135deg,#4f46e5,#7c3aed)",
    color: "#ffffff",
    padding: "15px",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: "800",
    cursor: "pointer",
  },

  error: {
    maxWidth: "720px",
    margin: "25px auto",
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "15px",
    borderRadius: "10px",
  },

  loadingCard: {
    maxWidth: "720px",
    margin: "30px auto",
    background: "#ffffff",
    padding: "40px",
    textAlign: "center",
    borderRadius: "18px",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.07)",
  },

  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #e5e7eb",
    borderTop: "4px solid #4f46e5",
    borderRadius: "50%",
    margin: "0 auto 18px",
  },

  results: {
    maxWidth: "950px",
    margin: "0 auto",
  },

  resultTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
    gap: "20px",
  },

  resultBadge: {
    color: "#16a34a",
    fontSize: "12px",
    fontWeight: "800",
    letterSpacing: "1px",
  },

  resultTitle: {
    margin: "7px 0",
    fontSize: "30px",
    color: "#111827",
  },

  fileName: {
    margin: 0,
    color: "#64748b",
  },

  newAnalysisButton: {
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    padding: "10px 16px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },

  scoreCard: {
    background:
      "linear-gradient(135deg,#eef2ff,#f5f3ff)",
    padding: "30px",
    borderRadius: "18px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
  },

  sectionLabel: {
    fontSize: "12px",
    color: "#6366f1",
    fontWeight: "800",
    letterSpacing: "1px",
  },

  score: {
    fontSize: "55px",
    margin: "8px 0",
    color: "#111827",
  },

  scoreOut: {
    fontSize: "24px",
    color: "#64748b",
  },

  scoreText: {
    margin: 0,
    color: "#64748b",
  },

  scoreCircle: {
    width: "110px",
    height: "110px",
    borderRadius: "50%",
    border: "8px solid",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    background: "#ffffff",
    fontWeight: "800",
  },

  card: {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "16px",
    marginBottom: "18px",
    border: "1px solid #e5e7eb",
    boxShadow:
      "0 7px 22px rgba(15,23,42,0.05)",
  },

  cardTitle: {
    marginTop: 0,
    marginBottom: "18px",
    color: "#111827",
    fontSize: "18px",
  },

  twoColumns: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(250px,1fr))",
    gap: "15px",
  },

  infoItem: {
    background: "#f8fafc",
    padding: "15px",
    borderRadius: "10px",
    overflowWrap: "anywhere",
  },

  label: {
    display: "block",
    fontSize: "11px",
    color: "#64748b",
    textTransform: "uppercase",
    fontWeight: "800",
    marginBottom: "6px",
  },

  tags: {
    display: "flex",
    flexWrap: "wrap",
    gap: "9px",
  },

  tag: {
    background: "#eef2ff",
    color: "#4338ca",
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
  },

  list: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  listItem: {
    padding: "12px 14px",
    background: "#f8fafc",
    borderRadius: "9px",
    color: "#334155",
  },

  experienceList: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },

  experienceItem: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
    padding: "15px",
    background: "#f8fafc",
    borderRadius: "10px",
  },

  timelineDot: {
    color: "#4f46e5",
  },

  experienceDuration: {
    display: "inline-block",
    background: "#eef2ff",
    color: "#4338ca",
    padding: "12px 18px",
    borderRadius: "10px",
    fontWeight: "700",
  },

  projectGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(260px,1fr))",
    gap: "15px",
  },

  projectCard: {
    display: "flex",
    gap: "13px",
    padding: "17px",
    background: "#f8fafc",
    borderRadius: "12px",
  },

  projectNumber: {
    width: "32px",
    height: "32px",
    minWidth: "32px",
    borderRadius: "8px",
    background: "#4f46e5",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  projectTitle: {
    margin: "0 0 5px",
    color: "#111827",
    fontSize: "15px",
  },

  projectDescription: {
    margin: 0,
    color: "#64748b",
    fontSize: "13px",
    lineHeight: "1.5",
  },

  summary: {
    color: "#475569",
    lineHeight: "1.7",
    whiteSpace: "pre-line",
  },

  suggestionCard: {
    background: "#fffbeb",
    padding: "25px",
    borderRadius: "16px",
    border: "1px solid #fde68a",
    marginBottom: "18px",
  },

  suggestion: {
    display: "flex",
    gap: "10px",
    alignItems: "flex-start",
    color: "#92400e",
  },

  suggestionText: {
  margin: 0,
},

  extractedHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
  },

  ocrBadge: {
    background: "#e0e7ff",
    color: "#4338ca",
    padding: "5px 9px",
    borderRadius: "8px",
    fontSize: "10px",
    fontWeight: "800",
  },

  extractedText: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "18px",
    color: "#334155",
    lineHeight: "1.7",
    whiteSpace: "pre-wrap",
    maxHeight: "400px",
    overflowY: "auto",
    fontSize: "13px",
  },

  bottomAction: {
    textAlign: "center",
    marginTop: "30px",
  },

  bottomButton: {
    border: "none",
    background:
      "linear-gradient(135deg,#4f46e5,#7c3aed)",
    color: "#ffffff",
    padding: "13px 22px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "700",
  },

  empty: {
    color: "#94a3b8",
  },
};

export default ResumeAnalyzer;