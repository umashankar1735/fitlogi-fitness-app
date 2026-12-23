import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import AuthBanner from "../components/AuthBanner";
import { fitlogiApi } from "../api/fitlogiApi";
import "./Goals.css";

function Goals() {
  const { user } = useContext(AuthContext);
  const userId = user?.user?.id || user?.id || null;
  const [showModal, setShowModal] = useState(false);
  const [goals, setGoals] = useState([]);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    target: "",
    unit: "",
    category: "Weight Loss/Gain",
    deadline: "",
  });

  useEffect(() => {
    if (!userId) {
      setGoals([]);
      return;
    }
    fitlogiApi
      .getGoals(userId)
      .then((data) => setGoals(Array.isArray(data) ? data : []))
      .catch(() => setError("Failed to load goals."));
  }, [userId]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!userId) {
      setError("Please sign in (or click Load Demo Account) to save goals.");
      setShowModal(false);
      return;
    }
    if (!formData.title.trim()) {
      setError("Please provide a goal title.");
      return;
    }
    try {
      const created = await fitlogiApi.createGoal({ ...formData, userId });
      setGoals((prev) => [created, ...prev]);
      setFormData({
        title: "",
        description: "",
        target: "",
        unit: "",
        category: "Weight Loss/Gain",
        deadline: "",
      });
      setError("");
      setShowModal(false);
    } catch {
      setError("Error saving goal.");
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await fitlogiApi.deleteGoal(id);
      setGoals((prev) => prev.filter((g) => g._id !== id));
    } catch {
      setError("Could not delete goal.");
    }
  };

  return (
    <div className="goals-page">
      <div className="goals-header">
        <h2>🎯 Goals</h2>
        <p>Set and track your fitness objectives!</p>
        <button className="new-goal-btn" onClick={() => setShowModal(true)}>
          + New Goal
        </button>
      </div>

      {error && <p style={{ color: "#dc2626", textAlign: "center" }}>{error}</p>}
      <AuthBanner contextLabel="personal goals" />

      <div className="active-goals">
        <h3>Active Goals ({goals.length})</h3>
        {goals.length === 0 ? (
          <p>No goals added yet.</p>
        ) : (
          goals.map((goal, idx) => (
            <div key={goal._id || idx} className="goal-item">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4>{goal.title}</h4>
                {goal._id && (
                  <button
                    onClick={() => handleDeleteGoal(goal._id)}
                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1rem" }}
                    title="Delete goal"
                  >
                    🗑️
                  </button>
                )}
              </div>
              <p>{goal.description}</p>
              <p>
                Target: {goal.target} {goal.unit}
              </p>
              <p>Category: {goal.category}</p>
              <p>Deadline: {goal.deadline}</p>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Create New Goal</h2>

            <input
              type="text"
              name="title"
              placeholder="e.g., Lose 10kg, Bench press 100kg"
              value={formData.title}
              onChange={handleChange}
              required
            />

            <textarea
              name="description"
              placeholder="Describe your goal in detail"
              value={formData.description}
              onChange={handleChange}
            ></textarea>

            <div className="row">
              <input
                type="number"
                name="target"
                placeholder="100"
                value={formData.target}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="unit"
                placeholder="kg, lbs, km, etc."
                value={formData.unit}
                onChange={handleChange}
              />
            </div>

            <select name="category" value={formData.category} onChange={handleChange}>
              <option>Weight Loss/Gain</option>
              <option>Muscle Gain</option>
              <option>Endurance</option>
              <option>Flexibility</option>
              <option>Habit Formation</option>
            </select>

            <input
              type="date"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              required
            />

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="create-btn" onClick={handleSubmit}>
                Create Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Goals;
