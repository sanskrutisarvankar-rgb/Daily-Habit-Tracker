import { useState, useEffect } from "react";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import { api } from "../utils/api";
import { useToast } from "../context/ToastContext";

import {
  Chart as ChartJS,
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend,
  Title
} from "chart.js";

ChartJS.register(
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend,
  Title
);

function Dashboard() {
  const { addToast } = useToast();
  const quotes = [
    "Small daily improvements lead to big results.",
    "We are what we repeatedly do. Excellence is a habit.",
    "Success is the sum of small efforts repeated daily.",
    "Your future is created by what you do today.",
    "Consistency beats motivation."
  ];
  const [quote, setQuote] = useState("");

  const todayIndex = new Date().getDay();
  const adjustedDay = todayIndex === 0 ? 6 : todayIndex - 1;

  const user = localStorage.getItem("user");
  const userId = localStorage.getItem("userId");

  const [habitInput, setHabitInput] = useState("");
  const [habitTime, setHabitTime] = useState("18:00");
  const [habitWindow, setHabitWindow] = useState(0);

  const [habits, setHabits] = useState([]);
  
  const [showMCQ, setShowMCQ] = useState(false);
  const [selectedHabitId, setSelectedHabitId] = useState(null);
  const [mcqTimeUtilized, setMcqTimeUtilized] = useState(100);
  const [mcqFocused, setMcqFocused] = useState(true);

  // Edit Habit State
  const [editingHabitId, setEditingHabitId] = useState(null);
  
  // Menu State
  const [menuOpenId, setMenuOpenId] = useState(null);

  // Request Notification Permission
  useEffect(() => {
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const testNotification = () => {
    if (Notification.permission === "granted") {
      new Notification("Habit Tracker Test", {
        body: "This is a test notification! It's working.",
        icon: "/vite.svg"
      });
    } else {
      addToast("Native notifications are blocked in your browser.", "error");
    }
  };

  const loadHabits = async () => {
    if (!userId) return;
    try {
      const data = await api.getUserHabits(userId);
      
      const mapped = data.map(h => {
        const weekArr = [false, false, false, false, false, false, false];
        const today = new Date();
        // Reset to midnight for accurate day comparison
        today.setHours(0, 0, 0, 0);

        if (h.logs && Array.isArray(h.logs)) {
          h.logs.forEach(log => {
             // Backend stores logDate as YYYY-MM-DD
             const [year, month, day] = log.logDate.split('-').map(Number);
             const logDate = new Date(year, month - 1, day);
             
             // Calculate how many days ago this was
             const diffTime = today - logDate;
             const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
             
             // If within the last 7 days and current week, match the exact day
             if (diffDays >= 0 && diffDays < 7) {
                const dayIndex = logDate.getDay() === 0 ? 6 : logDate.getDay() - 1;
                weekArr[dayIndex] = true;
             }
          });
        }

        return {
          ...h,
          week: weekArr
        };
      });
      setHabits(mapped);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHabits();
    const random = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(random);
  }, []);

  async function addHabit() {
    if (habits.length >= 7) {
      alert("You can track maximum 7 habits. Focus on consistency!");
      return;
    }
    if (!habitInput.trim()) return;

    try {
      await api.createHabit(userId, {
        name: habitInput,
        reminderTime: habitTime,
        windowDuration: Number(habitWindow)
      });
      loadHabits();
      setHabitInput("");
      setHabitTime("18:00");
      setHabitWindow(0);
    } catch (err) {
      alert("Error adding habit: " + err.message);
    }
  }

  function startEdit(habit) {
    setEditingHabitId(habit.id);
    setHabitInput(habit.name);
    setHabitTime(habit.reminderTime);
    setHabitWindow(habit.windowDuration);
  }

  function cancelEdit() {
    setEditingHabitId(null);
    setHabitInput("");
    setHabitTime("18:00");
    setHabitWindow(0);
  }

  async function saveEdit() {
    if (!habitInput.trim()) return;
    try {
      await api.updateHabit(editingHabitId, {
        name: habitInput,
        reminderTime: habitTime,
        windowDuration: Number(habitWindow)
      });
      loadHabits();
      cancelEdit();
      addToast("Habit updated successfully!", "success");
    } catch (err) { addToast("Error saving edit: " + err.message, "error"); }
  }

  async function removeHabit(habit) {
    const created = new Date(habit.createdAt);
    const diffTime = Math.abs(new Date() - created);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      addToast(`Discipline Required! You must try this for at least ${30 - diffDays} more days.`, "error");
      return;
    }

    if (!window.confirm("Are you sure you want to permanently delete this habit?")) return;
    try {
      await api.deleteHabit(habit.id);
      addToast("Habit deleted. Focus on your other goals!", "success");
      loadHabits();
    } catch (err) { addToast("Error deleting habit: " + err.message, "error"); }
  }

  function toggleHabit(id) {
    const habit = habits.find(h => h.id === id);
    if (!habit) return;

    // Check Window
    const now = new Date();
    const [hour, min] = habit.reminderTime.split(":").map(Number);
    const start = new Date();
    start.setHours(hour, min, 0, 0);
    const end = new Date(start.getTime() + (habit.windowDuration || 120) * 60000);

    let onTime = true;
    if (now < start || now > end) {
      const proceed = window.confirm("You are outside the scheduled window. Mark anyway? This will affect your streak.");
      if (!proceed) return;
      onTime = false;
    }

    // Open MCQ Modal
    setSelectedHabitId(id);
    setShowMCQ(true);
  }

  async function submitMCQ() {
    try {
      await api.logHabit(selectedHabitId, {
        logDate: new Date().toISOString().split('T')[0],
        timeUtilizedPercent: Number(mcqTimeUtilized),
        fullyFocused: mcqFocused,
        onTime: true // we can expand logic here if needed
      });
      setShowMCQ(false);
      setHabits(prev => prev.map(h => {
        if(h.id === selectedHabitId) {
          const w = [...h.week];
          w[adjustedDay] = true;
          return {...h, week: w};
        }
        return h;
      }));
      addToast("Habit logged! Keep growing. 🌱", "success");
    } catch (err) {
      addToast("Error logging completion: " + err.message, "error");
    }
  }

  function getTreeStage(streak) {
    if (streak >= 14) return "🌲";
    if (streak >= 7) return "🌳";
    if (streak >= 3) return "🌿";
    return "🌱";
  }

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const completedToday = habits.filter(h => h.week[adjustedDay]).length;
  const progress = habits.length === 0 ? 0 : Math.round((completedToday / habits.length) * 100);

  const completionChartData = {
    labels: habits.map(h => h.name.length > 8 ? h.name.substring(0, 8) + ".." : h.name),
    datasets: [
      {
        label: "Completion %",
        data: habits.map(h => {
          if (!h.logs || h.logs.length === 0) return 0;
          const sum = h.logs.reduce((acc, l) => acc + (l.timeUtilizedPercent || 0), 0);
          return Math.round(sum / h.logs.length);
        }),
        backgroundColor: "rgba(108, 92, 231, 0.8)",
        borderColor: "rgba(108, 92, 231, 1)",
        borderWidth: 1,
        borderRadius: 8,
        barPercentage: 0.5
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: "Habit Completion Rate", color: "white", font: { size: 16 } },
      tooltip: { backgroundColor: 'rgba(0,0,0,0.8)', padding: 12, cornerRadius: 8 }
    },
    scales: {
      x: { ticks: { color: "#a0a0a0" }, grid: { display: false } },
      y: { min: 0, max: 100, ticks: { color: "#a0a0a0", stepSize: 20 }, grid: { color: "rgba(255,255,255,0.05)", borderDash: [5, 5] } }
    }
  };

  const focusChartData = {
    labels: habits.map(h => h.name.length > 8 ? h.name.substring(0, 8) + ".." : h.name),
    datasets: [
      {
        label: "Focus %",
        data: habits.map(h => {
          if (!h.logs || h.logs.length === 0) return 0;
          const focused = h.logs.filter(l => l.fullyFocused).length;
          return Math.round((focused / h.logs.length) * 100);
        }),
        borderColor: "#00cec9",
        backgroundColor: "#00cec9",
        pointBackgroundColor: "#fff",
        pointBorderColor: "#00cec9",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.4
      }
    ]
  };

  const focusChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: "Average Focus %", color: "white", font: { size: 16 } },
      tooltip: { backgroundColor: 'rgba(0,0,0,0.8)', padding: 12, cornerRadius: 8 }
    },
    scales: {
      x: { ticks: { color: "#a0a0a0" }, grid: { display: false } },
      y: { min: 0, max: 100, ticks: { color: "#a0a0a0", stepSize: 20 }, grid: { color: "rgba(255,255,255,0.05)", borderDash: [5, 5] } }
    }
  };

  const doughnutData = {
    labels: ["Completed", "Remaining"],
    datasets: [
      {
        data: [completedToday, habits.length - completedToday],
        backgroundColor: ["#fdcb6e", "rgba(255,255,255,0.05)"],
        borderWidth: 0,
        hoverOffset: 4
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    animation: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: "Daily Progress", color: "white", font: { size: 16 } },
      tooltip: { enabled: false }
    }
  };

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  }

  return (
    <div>
      <div className="dashboard-header">
        <h2>{getGreeting()}, {user} 🌿</h2>
        <div
          className="profile-top"
          onClick={() => window.location.href = "/profile"}
        >
          {user?.charAt(0).toUpperCase()}
        </div>
      </div>

      <p className="motivation">"{quote}"</p>

      <div className="cards">
        <div className="card">
          <h3>{habits.length}</h3>
          <p>Total Habits</p>
        </div>
        <div className="card">
          <h3>{completedToday}</h3>
          <p>Completed Today</p>
        </div>
        <div className="card">
          <h3>{progress}%</h3>
          <p>Progress</p>
        </div>
      </div>

      <div className="habit-box">
        <input
          type="text"
          placeholder="Add new habit"
          value={habitInput}
          onChange={(e) => setHabitInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              editingHabitId ? saveEdit() : addHabit();
            }
          }}
        />
        <input
          type="time"
          value={habitTime}
          onChange={(e) => setHabitTime(e.target.value)}
        />
        <input
          type="number"
          placeholder="Mins"
          min="1"
          value={habitWindow === 0 ? "" : habitWindow}
          onChange={(e) => setHabitWindow(e.target.value)}
        />
        
        {editingHabitId ? (
          <>
            <button onClick={saveEdit} style={{ background: "#2196F3" }}>Save Changes</button>
            <button onClick={cancelEdit} style={{ background: "transparent", border: "1px solid white" }}>Cancel</button>
          </>
        ) : (
          <button onClick={addHabit}>Add Habit</button>
        )}
      </div>

      <h3 className="section-title">Weekly Progress</h3>
      
      <div className="week-grid">
        <div className="week-header">
          <div className="habit-name" style={{textAlign: "center"}}>Habit</div>
          {days.map((d, i) => (
            <div key={i} style={{ textAlign: "center", color: i === adjustedDay ? "#4caf50" : "inherit" }}>
               {d}
            </div>
          ))}
        </div>

        {habits.map((habit) => (
          <div key={habit.id} className="week-row" style={{ position: "relative" }}>
            <div className="habit-name" style={{ display: 'flex', alignItems: 'center' }}>
              <span className="tree">{getTreeStage(habit.currentStreak || 0)}</span>
              <span className="title-tooltip" data-tooltip={`Reminder at ${habit.reminderTime || "08:00"}`}>
                {habit.name.length > 15 ? habit.name.substring(0, 13) + ".." : habit.name}
              </span>
              <span className="streak" style={{marginLeft: 'auto', paddingLeft: '10px'}}>🔥 {habit.currentStreak || 0}</span>
            </div>

            {days.map((_, index) => {
              const isPast = index < adjustedDay;
              const isToday = index === adjustedDay;
              const isFuture = index > adjustedDay;
              const isDone = habit.week[index];

              return (
                <div
                  key={index}
                  className={`day-box ${isDone ? "done" : ""} ${isPast || isFuture ? (isDone ? "done" : "past") : ""}`}
                  onClick={() => {
                    if (isToday && !isDone) toggleHabit(habit.id);
                  }}
                  style={{ cursor: (isToday && !isDone) ? 'pointer' : 'default' }}
                >
                  {isDone ? "✓" : (isToday ? "+" : "")}
                </div>
              );
            })}

            <div className="habit-actions-menu" style={{ marginLeft: "auto", position: "relative" }}>
               <button 
                  onClick={() => setMenuOpenId(menuOpenId === habit.id ? null : habit.id)}
                  style={{ background: "transparent", border: "none", color: "white", fontSize: "24px", cursor: "pointer", padding: "0 10px" }}
               >
                 ⋮
               </button>
               
               {menuOpenId === habit.id && (
                 <div style={{ position: "absolute", right: "0", top: "100%", background: "#333", border: "1px solid #4CAF50", borderRadius: "8px", padding: "10px", display: "flex", flexDirection: "column", gap: "8px", zIndex: 10, width: "120px" }}>
                   <button onClick={() => { startEdit(habit); setMenuOpenId(null); }} style={{ background: "transparent", border: "none", color: "white", textAlign: "left", cursor: "pointer", padding: "5px" }}>✏️ Edit</button>
                   <button onClick={() => { removeHabit(habit); setMenuOpenId(null); }} style={{ background: "transparent", border: "none", color: "#e53935", textAlign: "left", cursor: "pointer", padding: "5px" }}>🗑️ Delete</button>
                   <p style={{fontSize: '10px', color: '#999', margin: '0 5px'}}>Required: 30 days trial</p>

                 </div>
               )}
            </div>
          </div>
        ))}
      </div>

      {/* MCQ MODAL */}
      {showMCQ && (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
            backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', 
            justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="modal-content" style={{
            backgroundColor: '#1E1E1E', padding: '30px', borderRadius: '12px',
            color: 'white', maxWidth: '400px', width: '100%'
          }}>
            <h3>Habit Completion Details</h3>
            <p style={{marginBottom: '20px', color: '#ccc'}}>To calculate your streak accurately, tell us how you did.</p>
            
            <div style={{marginBottom: '15px'}}>
              <label style={{display: 'block', marginBottom: '8px'}}>Time Utilized (%)</label>
              <select 
                value={mcqTimeUtilized} 
                onChange={e => setMcqTimeUtilized(e.target.value)}
                style={{width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#333', color: 'white', border: '1px solid #4CAF50'}}
              >
                <option value={30}>30%</option>
                <option value={50}>50%</option>
                <option value={75}>75%</option>
                <option value={100}>100%</option>
              </select>
            </div>

            <div style={{marginBottom: '25px'}}>
              <label style={{display: 'block', marginBottom: '8px'}}>Were you fully focused?</label>
              <select 
                value={mcqFocused ? "yes" : "no"} 
                onChange={e => setMcqFocused(e.target.value === "yes")}
                style={{width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#333', color: 'white', border: '1px solid #4CAF50'}}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>

            <div style={{display: 'flex', justifyContent: 'flex-end', gap: '10px'}}>
              <button 
                onClick={() => setShowMCQ(false)}
                style={{padding: '8px 16px', borderRadius: '6px', background: 'transparent', border: '1px solid #ccc', color: 'white'}}
              >Cancel</button>
              <button 
                onClick={submitMCQ}
                style={{padding: '8px 16px', borderRadius: '6px', background: '#4CAF50', border: 'none', color: 'white', fontWeight: 'bold'}}
              >Submit Log</button>
            </div>
          </div>
        </div>
      )}

      <h3 className="section-title">Habit Analytics</h3>
      <div style={{ display: "flex", gap: "25px", marginTop: "30px", flexWrap: "wrap", justifyContent: "center", marginBottom: "40px" }}>
        
        <div className="card" style={{ width: "320px", height: "300px", padding: "20px", background: "linear-gradient(145deg, #2b2b2b, #1e1e1e)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <Bar data={completionChartData} options={chartOptions} />
        </div>
        
        <div className="card" style={{ width: "320px", height: "300px", padding: "20px", background: "linear-gradient(145deg, #2b2b2b, #1e1e1e)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <Line data={focusChartData} options={focusChartOptions} />
        </div>
        
        <div className="card" style={{ width: "280px", height: "300px", padding: "20px", background: "linear-gradient(145deg, #2b2b2b, #1e1e1e)", border: "1px solid rgba(255,255,255,0.05)", display: "flex", flexDirection: "column" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <Doughnut data={doughnutData} options={doughnutOptions} />
            <div style={{ position: "absolute", textAlign: "center", top: "54%", pointerEvents: "none" }}>
              <h2 style={{ margin: 0, color: "#fdcb6e", fontSize: "2.5rem", textShadow: "0px 0px 10px rgba(253, 203, 110, 0.4)" }}>{progress}%</h2>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;