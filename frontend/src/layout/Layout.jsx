import { useState, useEffect, useRef } from "react";
import { Link, Outlet } from "react-router-dom";
import { api } from "../utils/api";

function Layout() {
  const [open, setOpen] = useState(true);
  const [habits, setHabits] = useState([]);
  const userId = localStorage.getItem("userId");

  const loadHabits = async () => {
    if (!userId) return;
    try {
      const data = await api.getUserHabits(userId);
      setHabits(data);
    } catch (err) {
      console.error("Failed to load habits for notifications", err);
    }
  };

  useEffect(() => {
    loadHabits();
    // Fetch habits every 10 seconds so new test habits are picked up immediately!
    const id = setInterval(loadHabits, 10000);
    return () => clearInterval(id);
  }, [userId]);

  // Global Notification Engine
  const notifiedHabitsRef = useRef(new Set());

  useEffect(() => {
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const currentDate = now.toDateString();
      
      if (habits.length === 0) return;

      habits.forEach(habit => {
        if (habit.reminderTime === currentTime) {
          const notificationKey = `${habit.id}-${currentDate}-${currentTime}`;
          
          if (!notifiedHabitsRef.current.has(notificationKey)) {
            notifiedHabitsRef.current.add(notificationKey);
            
            if (Notification.permission === "granted") {
               new Notification(`⏰ Ritual Time: ${habit.name}`, {
                 body: "It's time for your habit! Open the dashboard to mark it done.",
                 icon: '/vite.svg'
               });
            } else {
               alert(`⏰ Ritual Time: ${habit.name}! Let's get it done.`);
            }
          }
        }
      });
    }, 10000); // Check every 10 seconds to ensure high precision

    return () => clearInterval(interval);
  }, [habits]);

  return (
    <div className="layout">
      <div className={`sidebar ${open ? "open" : "closed"}`}>
        <div className="sidebar-top">
          <button className="menu-btn" onClick={() => setOpen(!open)}>
            ☰
          </button>
          <h3>🌿 HabitForest</h3>
        </div>
        <Link to="/">
          <span>📊</span> Dashboard
        </Link>
        <Link to="/ai">
          <span>🤖</span> AI Coach
        </Link>
        <Link to="/profile">
          <span>👤</span> Profile
        </Link>
        <Link to="/notifications">
          <span>🔔</span> Notifications
        </Link>
      </div>
      <div className="content">
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;