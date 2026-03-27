import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";

import "./App.css";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AICoach from "./pages/AICoach";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";

import Layout from "./layout/Layout";

function App() {
  // Clear stale mock-sessions from before the backend upgrade
  if (localStorage.getItem("user") && !localStorage.getItem("userId")) {
    localStorage.removeItem("user");
    localStorage.removeItem("habits");
  }

  // App-level user state
  const [user, setUser] = useState(localStorage.getItem("user"));

  return (
    <BrowserRouter>
      <Routes>

        {/* Login page */}
        <Route path="/login" element={<Login setUser={setUser} />} />

        {/* All routes inside Layout, only accessible if user exists */}
        <Route
          path="/"
          element={
            user ? <Layout setUser={setUser} /> : <Navigate to="/login" />
          }
        >
          {/* Dashboard is the index route */}
          <Route index element={<Dashboard />} />

          {/* Other pages */}
          <Route path="ai" element={<AICoach />} />
          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;