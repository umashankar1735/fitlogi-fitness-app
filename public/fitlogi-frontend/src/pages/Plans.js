import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fitlogiApi } from "../api/fitlogiApi";

function Plans() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [activePlanBanner, setActivePlanBanner] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const data = await fitlogiApi.getWorkoutPlans();
      setPlans(Array.isArray(data) ? data : []);
      setError("");
    } catch {
      setError("Could not load workout plans right now.");
    }
  };

  const handleStartPlan = (plan) => {
    setSelectedPlanId(plan._id);
    localStorage.setItem("activeWorkoutPlan", JSON.stringify(plan));
    setActivePlanBanner(`Started "${plan.title}" — track your daily sets in Exercise Tracker.`);
  };

  const handleDelete = async (id) => {
    try {
      await fitlogiApi.deleteWorkoutPlan(id);
      setPlans((prev) => prev.filter((plan) => plan._id !== id));
      if (selectedPlanId === id) setSelectedPlanId(null);
      setActivePlanBanner("Workout plan removed.");
    } catch {
      setError("Failed to delete the workout plan.");
    }
  };

  const filteredPlans =
    filter === "All" ? plans : plans.filter((p) => p.category === filter);

  const selectedPlan = plans.find((p) => p._id === selectedPlanId) || filteredPlans[0];

  return (
    <div style={{ maxWidth: 1160, margin: "28px auto", padding: "0 20px" }}>
      <header style={{ textAlign: "center", marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 8px", color: "#1e293b" }}>🏋️‍♀️ Workout Plans</h1>
        <p style={{ margin: 0, color: "#64748b" }}>Structured programs to achieve your fitness goals</p>
      </header>

      <div style={{ textAlign: "center", marginBottom: 24 }}>
        {["All", "Strength", "Cardio", "Flexibility"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            style={{
              margin: 5,
              padding: "10px 20px",
              background: filter === cat ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : "#e2e8f0",
              color: filter === cat ? "#fff" : "#334155",
              border: "none",
              borderRadius: 10,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && (
        <div style={{ marginBottom: 16, padding: "12px 16px", borderRadius: 10, background: "#fee2e2", color: "#b91c1c" }}>
          {error}
        </div>
      )}

      {activePlanBanner && (
        <div style={{ marginBottom: 16, padding: "12px 16px", borderRadius: 10, background: "#dcfce7", color: "#166534", fontWeight: 600 }}>
          {activePlanBanner}
        </div>
      )}

      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 560px" }}>
          <h3 style={{ marginTop: 0 }}>Available Plans ({filteredPlans.length})</h3>
          {filteredPlans.length === 0 ? (
            <p>No plans available for this category.</p>
          ) : (
            filteredPlans.map((plan) => (
              <div
                key={plan._id}
                onClick={() => setSelectedPlanId(plan._id)}
                style={{
                  border: selectedPlan?._id === plan._id ? "2px solid #667eea" : "1px solid #e2e8f0",
                  padding: 18,
                  borderRadius: 14,
                  marginBottom: 14,
                  backgroundColor: selectedPlan?._id === plan._id ? "#f5f7ff" : "#fff",
                  boxShadow: "0 4px 14px rgba(15, 23, 42, 0.05)",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <h4 style={{ margin: "0 0 6px", fontSize: "1.1rem", color: "#0f172a" }}>{plan.title}</h4>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#667eea", background: "#eef2ff", padding: "4px 10px", borderRadius: 999 }}>
                    {plan.category}
                  </span>
                </div>
                <p style={{ margin: "0 0 10px", color: "#475569" }}>{plan.description}</p>
                <p style={{ margin: "0 0 6px", fontSize: "0.92rem", color: "#334155" }}>
                  <strong>Duration:</strong> {plan.duration} weeks |{" "}
                  <strong>Frequency:</strong> {plan.frequency}x/week |{" "}
                  <strong>Level:</strong> {plan.level}
                </p>
                <p style={{ margin: "0 0 12px" }}>⭐ {plan.rating}</p>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartPlan(plan);
                    }}
                    style={{
                      padding: "8px 16px",
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      color: "#fff",
                      border: "none",
                      borderRadius: 8,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Start Plan
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(plan._id);
                    }}
                    style={{
                      padding: "8px 14px",
                      backgroundColor: "#ef4444",
                      color: "#fff",
                      border: "none",
                      borderRadius: 8,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div
          style={{
            flex: "0 1 340px",
            border: "1px solid #e2e8f0",
            padding: 20,
            borderRadius: 14,
            backgroundColor: "#fff",
            boxShadow: "0 4px 14px rgba(15, 23, 42, 0.05)",
          }}
        >
          {selectedPlan ? (
            <>
              <h3 style={{ marginTop: 0 }}>🚀 Selected Plan</h3>
              <h4>{selectedPlan.title}</h4>
              <p style={{ color: "#475569" }}>{selectedPlan.description}</p>
              <p><strong>Category:</strong> {selectedPlan.category}</p>
              <p><strong>Level:</strong> {selectedPlan.level}</p>
              <p><strong>Duration:</strong> {selectedPlan.duration} weeks</p>
              <p><strong>Frequency:</strong> {selectedPlan.frequency}x/week</p>
              <p>⭐ {selectedPlan.rating}</p>
              {Array.isArray(selectedPlan.exercises) && selectedPlan.exercises.length > 0 && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #e2e8f0" }}>
                  <strong>Sample Routine:</strong>
                  <ul style={{ paddingLeft: 18, margin: "8px 0 0" }}>
                    {selectedPlan.exercises.map((ex, idx) => (
                      <li key={idx} style={{ marginBottom: 4, fontSize: "0.9rem" }}>
                        {ex.name} ({ex.duration})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                onClick={() => navigate("/exercise")}
                style={{
                  marginTop: 16,
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: "#10b981",
                  color: "#fff",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Open Exercise Tracker →
              </button>
            </>
          ) : (
            <p>Select a plan to view details here</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Plans;
