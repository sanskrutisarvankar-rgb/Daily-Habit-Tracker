import { useState, useEffect } from "react";
import { api } from "../utils/api";
import { useToast } from "../context/ToastContext";

function Profile() {
    const { addToast } = useToast();

    const [name, setName] = useState(localStorage.getItem("user") || "");
    const [editing, setEditing] = useState(false);
    const [habits, setHabits] = useState([]);
    const [showGuide, setShowGuide] = useState(false);
    const [showRules, setShowRules] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [avatarColor, setAvatarColor] = useState(
        localStorage.getItem("avatarColor") || "#2E7D32"
    );
    const [memberSince, setMemberSince] = useState("");

    const userId = localStorage.getItem("userId");

    useEffect(() => {
        const fetchHabits = async () => {
             if (userId) {
                 try {
                     const data = await api.getUserHabits(userId);
                     setHabits(data);
                 } catch (e) {
                     console.error("Failed to load habits for profile", e);
                 }
             }
        };
        fetchHabits();

        let created = localStorage.getItem("memberSince");
        if (!created) {
            created = new Date().toLocaleDateString();
            localStorage.setItem("memberSince", created);
        }
        setMemberSince(created);
    }, [userId]);

    function saveName() {
        localStorage.setItem("user", name);
        setEditing(false);
    }

    function logout() {
        localStorage.removeItem("user");
        localStorage.removeItem("userId");
        localStorage.removeItem("habits");
        addToast("Logged out successfully. See you soon!", "success");
        setTimeout(() => window.location.href = "/", 1000);
    }

    function changeColor(color) {
        setAvatarColor(color);
        localStorage.setItem("avatarColor", color);
    }

    function resetHabits() {
        if (window.confirm("Are you sure? Note: this only clears local cache, database habits remain.")) {
            localStorage.removeItem("habits");
        }
    }

    function exportData() {
        const data = {
            user: name,
            habits: habits
        };
        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            { type: "application/json" }
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "habitforest-data.json";
        a.click();
        addToast("Your healthy habit data has been exported! 📂", "success");
    }

    /* ----- DYNAMIC CALCULATIONS ----- */

    const totalHabits = habits.length;

    const totalCompletions = habits.reduce((sum, h) => {
        return sum + (h.logs ? h.logs.length : 0);
    }, 0);

    const consistency = totalHabits > 0
        ? Math.min(100, Math.round((totalCompletions / (totalHabits * 7)) * 100))
        : 0;

    /* BEST HABIT STREAK */
    function bestHabitStreak() {
        if (habits.length === 0) return 0;
        return Math.max(0, ...habits.map(h => h.currentStreak || 0));
    }

    /* CONSISTENT DAYS STREAK (Average) */
    function consistentDays() {
        if (habits.length === 0) return 0;
        const sum = habits.reduce((acc, h) => acc + (h.currentStreak || 0), 0);
        return Math.round(sum / habits.length);
    }

    /* ACHIEVEMENTS */
    function achievements() {
        let badges = [];
        if (totalHabits >= 1) badges.push("🌱 First Habit");
        if (bestHabitStreak() >= 7) badges.push("🔥 7 Day Habit Streak");
        if (consistentDays() >= 3) badges.push("🌿 3 Consistent Days");
        if (totalCompletions >= 30) badges.push("🌳 30 Completions");
        
        if (badges.length === 0) badges.push("Start tracking to earn badges! ⭐");
        return badges;
    }

    return (

        <div className="profile-layout">

            {/* LEFT SIDE */}

            <div className="profile-left">

                <div className="profile-card">

                    <div
                        className="profile-avatar"
                        style={{ background: avatarColor }}
                    >
                        {name?.charAt(0).toUpperCase()}
                    </div>

                    {editing ? (

                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />

                    ) : (

                        <h3>{name}</h3>

                    )}

                    <p className="member">
                        Member Since {memberSince}
                    </p>

                    {editing ? (

                        <button onClick={saveName}>
                            Save
                        </button>

                    ) : (

                        <button onClick={() => setEditing(true)}>
                            Edit Profile
                        </button>

                    )}

                    <div className="stats">

                        <div className="stat">

                            <h3>{totalHabits}</h3>

                            <p>Habits</p>

                        </div>

                        <div className="stat">

                            <h3>{totalCompletions}</h3>

                            <p>Completions</p>

                        </div>

                    </div>

                    <button
                        className="logout"
                        onClick={logout}
                    >
                        Logout
                    </button>

                </div>

            </div>

            {/* RIGHT SIDE */}

            <div className="profile-right">

                <h2 className="progress-title">Your Progress</h2>

                <div className="score-card">

                    <h3>{consistency}%</h3>

                    <p>Consistency Score</p>

                    <p>
                        🔥 Best Habit Streak: {bestHabitStreak()}
                    </p>

                    <p>
                        🌳 Consistent Days: {consistentDays()}
                    </p>

                </div>

                <div className="achievement-card">

                    <h4>Achievements</h4>

                    <div className="badges">

                        {achievements().map((b, i) => (
                            <span key={i}>{b}</span>
                        ))}

                    </div>

                </div>

                <div className="guide">

                    <button
                        onClick={() => setShowGuide(!showGuide)}
                    >
                        📖 Guide {showGuide ? "▲" : "▼"}
                    </button>

                    {showGuide && (

                        <div>

                            <p>🌿 You can create up to <strong>7 habits</strong> at a time.</p>
                            <p>🌿 Each habit lasts <strong>1 month</strong>. After 1 month, you can modify it.</p>
                            <p>🌿 Complete habits only within the set <strong>time limits</strong>.</p>

                        </div>

                    )}

                </div>

                <div className="rules">

                    <button
                        onClick={() => setShowRules(!showRules)}
                    >
                        📜 Rules {showRules ? "▲" : "▼"}
                    </button>

                    {showRules && (

                        <div>

                            <p>✅ Only mark a habit as done if you <strong>actually performed it</strong>.</p>
                            <p>✅ Weekly progress grid resets every week, but your previous week’s data is <strong>saved</strong>.</p>
                            <p>✅ Your data is private; you cannot view other users’ habits.</p>

                        </div>

                    )}

                </div>

                <div className="settings">

                    <button
                        onClick={() => setShowSettings(!showSettings)}
                    >
                        ⚙ Settings {showSettings ? "▲" : "▼"}
                    </button>

                    {showSettings && (

                        <div>

                            <h4>Avatar Color</h4>

                            <div className="colors">

                                <div
                                    style={{ background: "#2E7D32" }}
                                    onClick={() => changeColor("#2E7D32")}
                                ></div>

                                <div
                                    style={{ background: "#1976D2" }}
                                    onClick={() => changeColor("#1976D2")}
                                ></div>

                                <div
                                    style={{ background: "#8E24AA" }}
                                    onClick={() => changeColor("#8E24AA")}
                                ></div>

                                <div
                                    style={{ background: "#F57C00" }}
                                    onClick={() => changeColor("#F57C00")}
                                ></div>

                            </div>

                            <button onClick={resetHabits}>
                                Reset Habits
                            </button>

                            <button onClick={exportData}>
                                Export Data
                            </button>

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

}

export default Profile;

