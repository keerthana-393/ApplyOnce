import { useState } from "react";
import API from "../services/api";

function ImageAnalyzer() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // ================================
  // SELECT IMAGE
  // ================================
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError("");
  };

  // ================================
  // ANALYZE IMAGE
  // ================================
  const analyzeImage = async () => {
    if (!image) {
      setError("Please upload a job screenshot first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await API.post(
        "/image-analyzer/analyze-image",
        formData
      );

      console.log("📸 Image Analyzer Response:", response.data);

      setResult(response.data);
    } catch (err) {
      console.error("Image Analyzer Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to analyze this image. Please try another screenshot."
      );
    } finally {
      setLoading(false);
    }
  };

  const analysis = result?.imageAnalysis;

  return (
    <div style={styles.page}>

      {/* ================================
          HERO
      ================================= */}

      <div style={styles.hero}>

        <div style={styles.badge}>
          📸 AI IMAGE ANALYZER
        </div>

        <h1 style={styles.title}>
          Turn Job Screenshots Into Opportunities
        </h1>

        <p style={styles.subtitle}>
          Upload a screenshot of a job posting and ApplyOnce
          will extract useful job information automatically.
        </p>

      </div>


      {/* ================================
          UPLOAD CARD
      ================================= */}

      <div style={styles.uploadCard}>

        <div style={styles.uploadIcon}>
          📤
        </div>

        <h2>
          Upload Job Screenshot
        </h2>

        <p style={styles.uploadText}>
          Upload a screenshot, poster, or image containing
          job information.
        </p>

        <label style={styles.uploadButton}>

          📁 Choose Image

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: "none" }}
          />

        </label>


        {/* IMAGE PREVIEW */}

        {preview && (
          <div style={styles.previewContainer}>

            <p style={styles.previewLabel}>
              Selected Screenshot
            </p>

            <img
              src={preview}
              alt="Job screenshot preview"
              style={styles.preview}
            />

          </div>
        )}


        {/* ANALYZE BUTTON */}

        {image && (
          <button
            onClick={analyzeImage}
            disabled={loading}
            style={{
              ...styles.analyzeButton,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading
              ? "🔍 Analyzing..."
              : "✨ Analyze Screenshot"}
          </button>
        )}

      </div>


      {/* ================================
          ERROR
      ================================= */}

      {error && (
        <div style={styles.error}>
          ❌ {error}
        </div>
      )}


      {/* ================================
          LOADING
      ================================= */}

      {loading && (
        <div style={styles.loading}>

          <div style={styles.spinner}></div>

          <h3>
            AI is analyzing your screenshot...
          </h3>

          <p>
            OCR is extracting text, skills,
            experience and application links.
          </p>

        </div>
      )}


      {/* ================================
          RESULTS
      ================================= */}

      {result?.success && analysis && (

        <div style={styles.result}>

          {/* HEADER */}

          <div style={styles.resultHeader}>

            <div style={styles.resultIcon}>
              🧠
            </div>

            <div>
              <h2 style={{ margin: 0 }}>
                Extracted Job Information
              </h2>

              <p style={styles.resultSubtitle}>
                Information detected from your screenshot
              </p>
            </div>

          </div>


          {/* ================================
              EMPLOYMENT TYPE
          ================================= */}

          <div style={styles.infoGrid}>

            <div style={styles.infoBox}>
              <span style={styles.label}>
                💼 Employment Type
              </span>

              <h3 style={styles.value}>
                {analysis.employmentType ||
                  "Not Specified"}
              </h3>
            </div>


            {/* EXPERIENCE */}

            <div style={styles.infoBox}>
              <span style={styles.label}>
                ⏳ Experience
              </span>

              <h3 style={styles.value}>
                {analysis.experience ||
                  "Not Specified"}
              </h3>
            </div>

          </div>


          {/* ================================
              SKILLS
          ================================= */}

          {analysis.skills?.length > 0 && (

            <div style={styles.infoBox}>

              <span style={styles.label}>
                🛠️ Detected Skills
              </span>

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

            </div>

          )}


          {/* ================================
              APPLICATION LINKS
          ================================= */}

          {analysis.applicationLinks?.length > 0 && (

            <div style={styles.applyBox}>

              <h3>
                🚀 Application Link Detected
              </h3>

              <p>
                ApplyOnce found a possible application
                link in the screenshot.
              </p>

              {analysis.applicationLinks.map(
                (link, index) => (

                  <a
                    key={index}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.applyButton}
                  >
                    🔗 Open Application {index + 1} →
                  </a>

                )
              )}

            </div>

          )}


          {/* ================================
              EXTRACTED TEXT
          ================================= */}

          <div style={styles.textBox}>

            <div style={styles.textHeader}>

              <span>
                📄 Extracted Text
              </span>

              <span style={styles.ocrBadge}>
                OCR
              </span>

            </div>

            <div style={styles.extractedText}>
              {analysis.extractedText}
            </div>

          </div>


          {/* ================================
              NO LINKS MESSAGE
          ================================= */}

          {(!analysis.applicationLinks ||
            analysis.applicationLinks.length === 0) && (

            <div style={styles.noLink}>
              ⚠️ No application link was detected
              in this screenshot.
            </div>

          )}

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
    padding: "50px 20px 80px",
    background:
      "linear-gradient(135deg,#f8f7ff,#eef2ff,#f8fafc)",
  },

  hero: {
    maxWidth: "850px",
    margin: "0 auto 35px",
    textAlign: "center",
  },

  badge: {
    display: "inline-block",
    background: "#dbeafe",
    color: "#2563eb",
    padding: "8px 16px",
    borderRadius: "30px",
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "1px",
  },

  title: {
    fontSize: "40px",
    margin: "15px 0",
    color: "#111827",
  },

  subtitle: {
    color: "#64748b",
    fontSize: "16px",
    lineHeight: "1.7",
  },

  uploadCard: {
    maxWidth: "700px",
    margin: "0 auto",
    background: "#ffffff",
    padding: "40px",
    borderRadius: "20px",
    textAlign: "center",
    boxShadow:
      "0 15px 40px rgba(15,23,42,0.08)",
    border: "1px solid #e5e7eb",
  },

  uploadIcon: {
    fontSize: "45px",
    marginBottom: "10px",
  },

  uploadText: {
    color: "#64748b",
  },

  uploadButton: {
    display: "inline-block",
    marginTop: "15px",
    background: "#4f46e5",
    color: "white",
    padding: "12px 22px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  previewContainer: {
    marginTop: "25px",
  },

  previewLabel: {
    fontSize: "13px",
    color: "#64748b",
    fontWeight: "600",
  },

  preview: {
    maxWidth: "100%",
    maxHeight: "450px",
    borderRadius: "12px",
    border: "1px solid #e5e7eb",
    boxShadow:
      "0 8px 25px rgba(15,23,42,0.08)",
  },

  analyzeButton: {
    display: "block",
    margin: "25px auto 0",
    background: "#16a34a",
    color: "white",
    border: "none",
    padding: "13px 25px",
    borderRadius: "9px",
    fontWeight: "700",
    cursor: "pointer",
  },

  error: {
    maxWidth: "700px",
    margin: "25px auto",
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "15px",
    borderRadius: "10px",
  },

  loading: {
    maxWidth: "700px",
    margin: "30px auto",
    background: "white",
    padding: "35px",
    textAlign: "center",
    borderRadius: "18px",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.08)",
  },

  spinner: {
    width: "35px",
    height: "35px",
    border: "4px solid #e5e7eb",
    borderTop: "4px solid #4f46e5",
    borderRadius: "50%",
    margin: "0 auto 15px",
    animation: "spin 1s linear infinite",
  },

  result: {
    maxWidth: "850px",
    margin: "35px auto",
    background: "white",
    padding: "30px",
    borderRadius: "18px",
    boxShadow:
      "0 10px 30px rgba(15,23,42,0.08)",
  },

  resultHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "25px",
    paddingBottom: "18px",
    borderBottom: "1px solid #e5e7eb",
  },

  resultIcon: {
    fontSize: "30px",
  },

  resultSubtitle: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(250px,1fr))",
    gap: "12px",
    marginBottom: "12px",
  },

  infoBox: {
    padding: "18px",
    marginBottom: "12px",
    background: "#f8fafc",
    borderRadius: "10px",
    border: "1px solid #e5e7eb",
  },

  label: {
    display: "block",
    color: "#64748b",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: "8px",
  },

  value: {
    margin: 0,
    color: "#111827",
    fontSize: "17px",
  },

  tags: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },

  tag: {
    background: "#eef2ff",
    color: "#4338ca",
    padding: "7px 11px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
  },

  applyBox: {
    marginTop: "20px",
    padding: "20px",
    background: "#ecfdf5",
    borderRadius: "12px",
    border: "1px solid #bbf7d0",
  },

  applyButton: {
    display: "inline-block",
    background: "#16a34a",
    color: "white",
    textDecoration: "none",
    padding: "11px 20px",
    borderRadius: "8px",
    fontWeight: "700",
    marginRight: "10px",
    marginTop: "8px",
  },

  textBox: {
    marginTop: "20px",
    background: "#f8fafc",
    borderRadius: "12px",
    border: "1px solid #e5e7eb",
    overflow: "hidden",
  },

  textHeader: {
    padding: "14px 18px",
    background: "#f1f5f9",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontWeight: "700",
    color: "#334155",
  },

  ocrBadge: {
    background: "#e0e7ff",
    color: "#4338ca",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "10px",
  },

  extractedText: {
    padding: "18px",
    color: "#475569",
    lineHeight: "1.7",
    whiteSpace: "pre-wrap",
    maxHeight: "400px",
    overflowY: "auto",
    fontSize: "14px",
  },

  noLink: {
    marginTop: "15px",
    padding: "14px",
    background: "#fff7ed",
    color: "#9a3412",
    borderRadius: "10px",
    fontSize: "13px",
  },
};

export default ImageAnalyzer;