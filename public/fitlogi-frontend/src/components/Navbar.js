import React, { useState, useEffect, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./Navbar.css";

const links = [
  { to: "/", label: "Home", icon: "🏠" },
  { to: "/exercise", label: "Exercise", icon: "🏋️" },
  { to: "/diet", label: "Diet", icon: "🥗" },
  { to: "/progress", label: "Progress", icon: "📊" },
  { to: "/plans", label: "Plans", icon: "📋" },
  { to: "/goals", label: "Goals", icon: "🎯" },
  { to: "/bmi", label: "BMI", icon: "⚖️" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);
  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="navbar-container">
        <div className="logo" onClick={() => { closeMenu(); navigate("/"); }}>
          <div className="logo-icon">💪</div>
          <span className="brand">FitLogi</span>
        </div>

        <ul className={`nav-links ${mobileMenuOpen ? "mobile-open" : ""}`}>
          {links.map(({ to, label, icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                onClick={closeMenu}
              >
                <span className="nav-icon">{icon}</span>
                <span className="nav-label">{label}</span>
              </NavLink>
            </li>
          ))}
          <li>
            <NavLink
              to={user ? "/dashboard" : "/login"}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              onClick={closeMenu}
            >
              <span className="nav-icon">{user ? "⚡" : "🔐"}</span>
              <span className="nav-label">{user ? "Dashboard" : "Login"}</span>
            </NavLink>
          </li>
          <li className="nav-cta">
            <button
              className="cta-button"
              onClick={() => {
                closeMenu();
                navigate("/?start=1");
              }}
            >
              Get Started
            </button>
          </li>
        </ul>

        <button
          className="mobile-menu-toggle"
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation menu"
        >
          <span className={`hamburger ${mobileMenuOpen ? "open" : ""}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
