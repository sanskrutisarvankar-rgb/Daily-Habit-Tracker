import { useState, useEffect } from "react";
import { api } from "../utils/api";

function AICoach() {
  const [suggestion, setSuggestion] = useState("Loading AI suggestion...");
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const fetchSuggestion = async () => {
      if (!userId) {
        setSuggestion("Please log in to get personalized suggestions.");
        return;
      }
      try {
        const res = await api.getAiSuggestions(userId);
        setSuggestion(res.suggestion);
      } catch (err) {
        setSuggestion("Failed to load AI suggestions. Keep doing your best!");
        console.error(err);
      }
    };
    fetchSuggestion();
  }, [userId]);

  return (
    <div className="content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="dashboard-header" style={{ width: '100%', maxWidth: '1000px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.8rem', width: '100%' }}>Your Progress Coach 🧠</h2>
      </div>
      
      <div className="ai-coach-card card">
        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          <div className="notif-icon-box">🧠</div>
          <div style={{ flex: 1 }}>
            <p className="ai-coach-suggestion">"{suggestion}"</p>
            <div className="ai-coach-footer">
              <span>— Your Personal Habit Guide</span>
              <span className="notif-status"><span className="status-pulse"></span> Online</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AICoach;