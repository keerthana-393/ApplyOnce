function AuthLayout({ children }) {
  return (
    <div style={styles.page}>
      <div style={styles.overlay}></div>
      <div style={styles.content}>{children}</div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundImage: "url('/assets/login-bg.jpg')", // ✅ YOUR IMAGE
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    position: "relative"
  },
  overlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.45)" // professional dark overlay
  },
  content: {
    position: "relative",
    zIndex: 1,
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px"
  }
};

export default AuthLayout;
