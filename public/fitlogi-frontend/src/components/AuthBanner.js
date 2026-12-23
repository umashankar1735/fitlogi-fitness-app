import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { fitlogiApi } from "../api/fitlogiApi";
import { setActiveUserId } from "../config";

const AuthBanner = ({ contextLabel = "workouts, progress analytics, and goals" }) => {
  const { user, login } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (user) return null;

  const handleQuickDemo = async () => {
    setLoading(true);
    try {
      const data = await fitlogiApi.login({
        email: "demo@fitlogi.app",
        password: "fitlogi123",
      });
      if (data?.user?.id) {
        setActiveUserId(data.user.id);
      }
      login(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background: "#eef2ff",
        border: "1px solid #c7d2fe",
        borderRadius: 14,
        padding: "14px 18px",
        marginBottom: 22,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <div style={{ color: "#1e1b4b", fontSize: "0.95rem" }}>
        <strong>Signed Out:</strong> Sign in or load the Demo Account to view and save personal{" "}
        {contextLabel}.
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button
          type="button"
          onClick={handleQuickDemo}
          disabled={loading}
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "#ffffff",
            border: "none",
            borderRadius: 8,
            padding: "8px 14px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {loading ? "Signing in..." : "Load Demo Account"}
        </button>
        <button
          type="button"
          onClick={() => navigate("/login")}
          style={{
            background: "#ffffff",
            color: "#3730a3",
            border: "1px solid #a5b4fc",
            borderRadius: 8,
            padding: "8px 14px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Sign In
        </button>
      </div>
    </div>
  );
};

export default AuthBanner;
