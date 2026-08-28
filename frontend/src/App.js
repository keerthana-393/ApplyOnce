import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Navbar from "./components/Navbar";
import Container from "./components/Container";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [userId, setUserId] = useState("");

  // ✅ RESTORE LOGIN AFTER REFRESH / REOPEN
  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      setUserId(storedUserId);
    }
  }, []);

  // ✅ LOGOUT (CLEAR EVERYTHING)
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    setUserId("");
  };

  return (
    <>
      <Navbar />
      <Container>
        {!userId ? (
          <Login setUserId={setUserId} />
        ) : (
          <Dashboard userId={userId} logout={logout} />
        )}
      </Container>
      <ToastContainer position="top-right" />
    </>
  );
}

export default App;
