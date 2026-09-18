import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import JobAnalyzer from "./pages/JobAnalyzer";
import ImageAnalyzer from "./pages/ImageAnalyzer";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";

import Navbar from "./components/Navbar";
import Container from "./components/Container";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [userId, setUserId] = useState("");

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");

    if (storedUserId) {
      setUserId(storedUserId);
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    setUserId("");
  };

  return (
    <BrowserRouter>

      <Navbar />

      <Container>

        <Routes>

          {/* LOGIN */}
          <Route
            path="/"
            element={
              !userId ? (
                <Login setUserId={setUserId} />
              ) : (
                <Navigate to="/dashboard" />
              )
            }
          />

          {/* DASHBOARD */}
          <Route
            path="/dashboard"
            element={
              userId ? (
                <Dashboard
                  userId={userId}
                  logout={logout}
                />
              ) : (
                <Navigate to="/" />
              )
            }
          />

          {/* AI JOB ANALYZER */}
          <Route
            path="/job-analyzer"
            element={
              userId ? (
                <JobAnalyzer />
              ) : (
                <Navigate to="/" />
              )
            }
          />
          {/* AI SCREENSHOT ANALYZER */}
<Route
  path="/image-analyzer"
  element={
    userId ? (
      <ImageAnalyzer />
    ) : (
      <Navigate to="/" />
    )
  }
/>
<Route
  path="/resume-analyzer"
  element={<ResumeAnalyzer />}
/>

        </Routes>

      </Container>

      <ToastContainer position="top-right" />

    </BrowserRouter>
  );
}

export default App;