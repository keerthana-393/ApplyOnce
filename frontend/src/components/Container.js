function Container({ children }) {
  return (
    <div
      style={{
        maxWidth: "1100px",      // wider like real dashboards
        margin: "40px auto",     // centered
        padding: "0 20px"        // safe padding for small screens
      }}
    >
      {children}
    </div>
  );
}

export default Container;
