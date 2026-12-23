import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import AuthBanner from "../components/AuthBanner";
import { fitlogiApi } from "../api/fitlogiApi";
import "./WorkoutHistory.css";

const WorkoutHistory = () => {
  const { user } = useContext(AuthContext);
  const userId = user?.user?.id || user?.id || null;
  const [workouts, setWorkouts] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!userId) {
      setWorkouts([]);
      setSelected(null);
      return;
    }
    fitlogiApi
      .getProgress(userId)
      .then((res) => {
        const remote = (res?.workouts || []).map((w) => ({
          _id: w._id,
          title: w.workoutName || w.title || "Workout Session",
          date: new Date(w.date).toISOString().slice(0, 10),
          duration: w.durationMinutes || w.duration || 30,
          calories: w.caloriesBurned || 0,
          exercises: Array.isArray(w.exercises)
            ? w.exercises.map((e) => e.name || e)
            : String(w.exercises || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
        }));
        setWorkouts(remote.sort((a, b) => new Date(b.date) - new Date(a.date)));
      })
      .catch(() => setWorkouts([]));
  }, [userId]);

  const handleDelete = async (index, workout) => {
    if (workout?._id) {
      await fitlogiApi.deleteWorkoutLog(workout._id).catch(() => {});
    }
    const newData = workouts.filter((_, i) => i !== index);
    setWorkouts(newData);
    setSelected(null);
  };

  return (
    <div className="wh-container">
      <h2>📊 Workout History</h2>
      <AuthBanner contextLabel="workout history" />
      <div className="wh-list">
        {workouts.length === 0 ? (
          <p className="wh-empty">No workouts found.</p>
        ) : (
          workouts.map((w, i) => (
            <div key={w._id || i} className="wh-card" onClick={() => setSelected(w)}>
              <div className="wh-card-left">
                <h3>{w.title}</h3>
                <p>{w.date} • {w.duration} mins {w.calories ? `• ${w.calories} cal` : ""}</p>
              </div>
              <div className="wh-icons">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(i, w);
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selected && (
        <div className="wh-modal" onClick={() => setSelected(null)}>
          <div className="wh-modal-content" onClick={(e) => e.stopPropagation()}>
            <span className="close" onClick={() => setSelected(null)}>❌</span>
            <h3>{selected.title}</h3>
            <p><strong>🗓️ Date:</strong> {selected.date}</p>
            <p><strong>⏱️ Duration:</strong> {selected.duration} mins</p>
            {selected.calories ? <p><strong>🔥 Calories:</strong> {selected.calories} cal</p> : null}
            <p><strong>🏋️ Exercises:</strong></p>
            <ul>
              {selected.exercises?.length ? (
                selected.exercises.map((ex, idx) => <li key={idx}>{ex}</li>)
              ) : (
                <li style={{ color: "#888" }}>No exercises listed</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkoutHistory;
