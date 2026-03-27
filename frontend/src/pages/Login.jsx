import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import { useToast } from "../context/ToastContext";

function Login({ setUser }) {
  const { addToast } = useToast();

  const [isLogin, setIsLogin] = useState(true);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isLogin) {
        // Login
        const data = await api.login(username, password);
        localStorage.setItem("user", data.username);
        localStorage.setItem("userId", data.id); // Save ID for API calls
        setUser(data.username);
        navigate("/");
      } else {
        // Sign Up
        const data = await api.register(username, email, password);
        localStorage.setItem("user", data.username);
        localStorage.setItem("userId", data.id); // Save ID for API calls
        setUser(data.username);
        navigate("/");
      }
    } catch (error) {
      addToast(error.message || "An error occurred", "error");
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>🌿 HabitForest</h2>

        <div className="tabs">
          <button
            className={isLogin ? "active" : ""}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>

          <button
            className={!isLogin ? "active" : ""}
            onClick={() => setIsLogin(false)}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          {!isLogin && (
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          )}

          {!isLogin && (
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          )}

          {isLogin && (
            <input
              type="text"
              placeholder="Username or Email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          )}

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">
            {isLogin ? "Login" : "Create Account"}
          </button>
        </form>

        {!isLogin && (
          <p className="switch-text">
            Already have an account?{" "}
            <span onClick={() => setIsLogin(true)}>Login</span>
          </p>
        )}

        {isLogin && (
          <p className="switch-text">
            Don't have an account?{" "}
            <span onClick={() => setIsLogin(false)}>Sign Up</span>
          </p>
        )}

      </div>
    </div>
  );
}

export default Login;