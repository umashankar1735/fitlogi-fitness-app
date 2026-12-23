import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { fitlogiApi } from "../api/fitlogiApi";
import { setActiveUserId } from "../config";
import "./Login.css";

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, login, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = isRegister
        ? await fitlogiApi.register({ name, email, password })
        : await fitlogiApi.login({ email, password });

      if (data?.user?.id) {
        setActiveUserId(data.user.id);
      }
      login(data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setIsRegister(false);
    setEmail("demo@fitlogi.app");
    setPassword("fitlogi123");
    setError("");
  };

  if (user) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h2>Signed In to FitLogi</h2>
          <p className="login-subtitle">
            Logged in as <strong>{user.user?.name || user.user?.email || "Member"}</strong>
          </p>
          <div className="login-actions">
            <button type="button" className="login-primary-btn" onClick={() => navigate("/dashboard")}>
              Go to Dashboard
            </button>
            <button type="button" className="login-secondary-btn" onClick={logout}>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={!isRegister ? "active" : ""}
            onClick={() => { setIsRegister(false); setError(""); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={isRegister ? "active" : ""}
            onClick={() => { setIsRegister(true); setError(""); }}
          >
            Create Account
          </button>
        </div>

        <h2>{isRegister ? "Join FitLogi" : "Welcome Back"}</h2>
        <p className="login-subtitle">
          {isRegister
            ? "Create your personal fitness & nutrition profile"
            : "Sign in to sync your workouts, goals, and progress"}
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          {isRegister && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Uma Shankar"
                value={name}
                required
                onChange={(e) => setName(e.target.value)}
              />
            </>
          )}

          <label>Email</label>
          <input
            type="email"
            placeholder="demo@fitlogi.app"
            value={email}
            required
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            required
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-primary-btn" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Create Account" : "Login"}
          </button>
        </form>

        {!isRegister && (
          <div className="demo-box">
            <span>Demo credentials: <code>demo@fitlogi.app</code> / <code>fitlogi123</code></span>
            <button type="button" className="demo-fill-btn" onClick={handleDemoFill}>
              Fill Demo Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
