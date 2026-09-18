import { Link, useLocation } from "react-router-dom";

function Navbar() {
  const location = useLocation();

  return (
    <div style={styles.nav}>

      {/* =========================
          BRAND
      ========================= */}
      <div style={styles.brand}>
        <h2 style={styles.title}>ApplyOnce</h2>

        <span style={styles.tag}>
          AI-Powered Job Application Platform
        </span>
      </div>


      {/* =========================
          NAVIGATION
      ========================= */}
      <div style={styles.navigation}>

        {/* DASHBOARD */}
        <Link
          to="/dashboard"
          style={{
            ...styles.link,
            ...(location.pathname === "/dashboard"
              ? styles.activeLink
              : {})
          }}
        >
          📊 Dashboard
        </Link>


        {/* AI JOB ANALYZER */}
        <Link
          to="/job-analyzer"
          style={{
            ...styles.aiButton,
            ...(location.pathname === "/job-analyzer"
              ? styles.activeAI
              : {})
          }}
        >
          ✨ AI Job Analyzer
        </Link>


        {/* SCREENSHOT ANALYZER */}
        <Link
          to="/image-analyzer"
          style={{
            ...styles.imageButton,
            ...(location.pathname === "/image-analyzer"
              ? styles.activeImage
              : {})
          }}
        >
          📸 Screenshot Analyzer
        </Link>
        <Link
  to="/resume-analyzer"
  style={styles.navLink}
>
  📄 Resume Analyzer
</Link>

      </div>


      {/* =========================
          SUBTITLE
      ========================= */}
      <p style={styles.subtitle}>
        Track • Analyze • Apply Smarter
      </p>

    </div>
  );
}


const styles = {

  /* =========================
     NAVBAR
  ========================= */

  nav: {
    backgroundColor: "#0f172a",
    color: "white",
    padding: "16px 32px",

    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",

    boxShadow: "0 6px 20px rgba(0,0,0,0.15)",

    position: "sticky",
    top: 0,
    zIndex: 1000,

    gap: "20px",

    flexWrap: "wrap"
  },


  /* =========================
     BRAND
  ========================= */

  brand: {
    display: "flex",
    flexDirection: "column"
  },

  title: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "700",
    letterSpacing: "0.3px"
  },

  tag: {
    fontSize: "12px",
    color: "#94a3b8",
    marginTop: "3px"
  },


  /* =========================
     NAVIGATION
  ========================= */

  navigation: {
    display: "flex",
    alignItems: "center",
    gap: "10px",

    marginLeft: "auto",

    flexWrap: "wrap"
  },


  /* =========================
     DASHBOARD
  ========================= */

  link: {
    textDecoration: "none",
    color: "#cbd5e1",

    fontSize: "14px",
    fontWeight: "600",

    padding: "10px 14px",

    borderRadius: "8px",

    transition: "all 0.2s ease"
  },

  activeLink: {
    backgroundColor: "#1e293b",
    color: "#ffffff"
  },


  /* =========================
     AI JOB ANALYZER
  ========================= */

  aiButton: {
    textDecoration: "none",

    color: "#ffffff",

    background:
      "linear-gradient(135deg, #6366f1, #8b5cf6)",

    padding: "10px 15px",

    borderRadius: "9px",

    fontSize: "14px",

    fontWeight: "600",

    boxShadow:
      "0 4px 12px rgba(99,102,241,0.3)",

    transition: "all 0.2s ease"
  },

  activeAI: {
    transform: "translateY(-1px)",

    boxShadow:
      "0 6px 18px rgba(99,102,241,0.45)"
  },


  /* =========================
     SCREENSHOT ANALYZER
  ========================= */

  imageButton: {
    textDecoration: "none",

    color: "#ffffff",

    background:
      "linear-gradient(135deg, #0891b2, #2563eb)",

    padding: "10px 15px",

    borderRadius: "9px",

    fontSize: "14px",

    fontWeight: "600",

    boxShadow:
      "0 4px 12px rgba(37,99,235,0.25)",

    transition: "all 0.2s ease"
  },

  activeImage: {
    transform: "translateY(-1px)",

    boxShadow:
      "0 6px 18px rgba(37,99,235,0.45)"
  },


  /* =========================
     SUBTITLE
  ========================= */

  subtitle: {
    margin: 0,

    fontSize: "13px",

    color: "#cbd5e1",

    whiteSpace: "nowrap"
  }
};


export default Navbar;