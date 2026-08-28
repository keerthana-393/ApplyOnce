function Navbar() {
  return (
    <div style={styles.nav}>
      <div style={styles.brand}>
        <h2 style={styles.title}>ApplyOnce</h2>
        <span style={styles.tag}>Job Application Tracker</span>
      </div>

      <p style={styles.subtitle}>
        Track all your applications in one place
      </p>
    </div>
  );
}

const styles = {
  nav: {
    backgroundColor: "#0f172a", // professional dark navy
    color: "white",
    padding: "18px 32px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",

    /* Real app polish */
    boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
    position: "sticky",
    top: 0,
    zIndex: 1000
  },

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
    marginTop: "2px"
  },

  subtitle: {
    margin: 0,
    fontSize: "14px",
    color: "#cbd5f5"
  }
};

export default Navbar;
