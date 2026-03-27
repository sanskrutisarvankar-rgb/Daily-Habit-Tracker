const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export const api = {
  // --- AUTH ---
  register: async (username, email, password) => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  login: async (username, password) => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  // --- HABITS ---
  getUserHabits: async (userId) => {
    const res = await fetch(`${BASE_URL}/habits/user/${userId}`);
    if (!res.ok) throw new Error("Failed to fetch habits");
    return res.json();
  },

  createHabit: async (userId, habitData) => {
    const res = await fetch(`${BASE_URL}/habits/user/${userId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(habitData)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  logHabit: async (habitId, logData) => {
    const res = await fetch(`${BASE_URL}/habits/${habitId}/log`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(logData)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  updateHabit: async (habitId, habitData) => {
    const res = await fetch(`${BASE_URL}/habits/${habitId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(habitData)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  deleteHabit: async (habitId) => {
    const res = await fetch(`${BASE_URL}/habits/${habitId}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error(await res.text());
    return res.text();
  },

  // --- AI COACH ---
  getAiSuggestions: async (userId) => {
    const res = await fetch(`${BASE_URL}/ai/suggestions/${userId}`);
    if (!res.ok) throw new Error("Failed to fetch suggestions");
    return res.json();
  }
};
