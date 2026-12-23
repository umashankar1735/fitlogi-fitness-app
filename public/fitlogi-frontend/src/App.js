import React, { useEffect } from "react";
import { HashRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import "./App.css";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Exercise from "./pages/Exercise";
import DietHome from "./pages/DietHome";
import DietPlans from "./pages/DietPlans";
import DietDetails from "./pages/DietDetails";
import BMICalculator from "./pages/BMICalculator";
import Progress from "./pages/Progress";
import CalorieDetails from "./pages/CalorieDetails";
import Tips from "./pages/Tips";
import Goals from "./pages/Goals";
import Plans from "./pages/Plans";
import Reminders from "./pages/Reminders";
import WorkoutHistory from "./pages/WorkoutHistory";
import Login from "./pages/Login";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Navbar />
      <main className="app-shell">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/exercise" element={<Exercise />} />
          <Route path="/diet" element={<DietHome />} />
          <Route path="/diet/plans" element={<DietPlans />} />
          <Route path="/diet/:goal" element={<DietDetails />} />
          <Route path="/bmi" element={<BMICalculator />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/calorie-details" element={<CalorieDetails />} />
          <Route path="/tips" element={<Tips />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/workout-plans" element={<Plans />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/history" element={<WorkoutHistory />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="*"
            element={
              <div className="not-found-page">
                <h2>Page Not Found</h2>
                <p>The page you are looking for does not exist.</p>
                <Link to="/" className="not-found-link">
                  Return Home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
