import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { fitlogiApi } from "../api/fitlogiApi";
import AuthBanner from "../components/AuthBanner";

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [summary, setSummary] = useState({ exercises: 0, workouts: 0, goals: 0 });
  const activeUserId = user?.user?.id || user?.id || null;

  useEffect(() => {
    if (!activeUserId) {
      setSummary({ exercises: 0, workouts: 0, goals: 0 });
      return;
    }

    Promise.all([
      fitlogiApi.getExercises(activeUserId).catch(() => []),
      fitlogiApi.getProgress(activeUserId).catch(() => ({ workouts: [] })),
      fitlogiApi.getGoals(activeUserId).catch(() => []),
    ]).then(([ex, prog, goals]) => {
      setSummary({
        exercises: Array.isArray(ex) ? ex.length : 0,
        workouts: Array.isArray(prog?.workouts) ? prog.workouts.length : 0,
        goals: Array.isArray(goals) ? goals.length : 0,
      });
    });
  }, [activeUserId]);

  const quickLinks = [
    { label: "Exercise Tracker", path: "/exercise", icon: "🏋️" },
    { label: "Nutrition & Diet", path: "/diet", icon: "🥗" },
    { label: "Calorie Tracker", path: "/calorie-details", icon: "🔥" },
    { label: "Progress Charts", path: "/progress", icon: "📊" },
    { label: "Workout Plans", path: "/plans", icon: "📋" },
    { label: "Fitness Goals", path: "/goals", icon: "🎯" },
    { label: "BMI Calculator", path: "/bmi", icon: "⚖️" },
    { label: "Reminders", path: "/reminders", icon: "⏰" },
    { label: "Workout History", path: "/history", icon: "📅" },
  ];

  return (
    <div style={{ maxWidth: 1120, margin: "32px auto", padding: "0 20px" }}>
      <div
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "#fff",
          borderRadius: 20,
          padding: 32,
          marginBottom: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 8px", color: "#fff" }}>
            {user?.user?.name ? `Welcome, ${user.user.name} 👋` : "Guest Dashboard"}
          </h1>
          <p style={{ margin: 0, opacity: 0.9 }}>
            {user
              ? "Your training metrics, nutrition tools, and active fitness targets in one hub."
              : "Signed out — personal metrics are cleared until you sign in."}
          </p>
        </div>
        {user ? (
          <button
            onClick={logout}
            style={{
              background: "rgba(255,255,255,0.2)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.35)",
              padding: "10px 18px",
              borderRadius: 10,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
        ) : (
          <button
            onClick={() => navigate("/login")}
            style={{
              background: "#fff",
              color: "#5568d3",
              border: "none",
              padding: "10px 18px",
              borderRadius: 10,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Sign In
          </button>
        )}
      </div>

      <AuthBanner />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 18, marginBottom: 28 }}>
        {[
          { label: "Tracked Exercises", value: summary.exercises, icon: "💪" },
          { label: "Logged Sessions", value: summary.workouts, icon: "📈" },
          { label: "Active Goals", value: summary.goals, icon: "🎯" },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 22,
              boxShadow: "0 6px 20px rgba(15, 23, 42, 0.06)",
            }}
          >
            <div style={{ fontSize: "1.8rem", marginBottom: 8 }}>{item.icon}</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, color: "#1e293b" }}>{item.value}</div>
            <div style={{ color: "#64748b", fontWeight: 600 }}>{item.label}</div>
          </div>
        ))}
      </div>

      <h3 style={{ marginBottom: 14 }}>Explore All FitLogi Modules</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
        {quickLinks.map((q) => (
          <button
            key={q.path}
            onClick={() => navigate(q.path)}
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 14,
              padding: "16px 18px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: "0.98rem",
              fontWeight: 600,
              color: "#1e293b",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
            }}
          >
            <span style={{ fontSize: "1.4rem" }}>{q.icon}</span>
            <span>{q.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
