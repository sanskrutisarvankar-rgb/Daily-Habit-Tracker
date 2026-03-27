import { useState, useEffect } from "react";
import { api } from "../utils/api";

function Notifications() {
  const [habits, setHabits] = useState([]);
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const load = async () => {
      if (!userId) return;
      try {
        const data = await api.getUserHabits(userId);
        setHabits(data);
      } catch (err) {
        console.error("Failed to load notifications", err);
      }
    };
    load();
  }, [userId]);

  return (
    <div className="content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="dashboard-header" style={{ width: '100%', maxWidth: '1000px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.8rem', width: '100%' }}>📌 Active Reminders</h2>
      </div>

      {habits.length === 0 && (
        <p className="card" style={{ opacity: 0.7 }}>No scheduled reminders yet! Create a habit on the Dashboard to see it here.</p>
      )}

      <div className="notification-list" style={{ marginTop: '40px' }}>
        {habits.map((h) => (
          <div key={h.id} className="card notification-card">
             <div className="notif-icon-box">⏰</div>
             <div className="notif-details">
                <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{h.name}</h3>
                <p style={{ opacity: 0.7 }}>Daily Reminder scheduled for <strong>{h.reminderTime}</strong></p>
             </div>
             <div className="notif-status">
                <span className="status-pulse"></span>
                Active Monitoring
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Notifications;