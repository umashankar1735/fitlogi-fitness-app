const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { isMongoConnected, getJwtSecret } = require("../db");
const { loadStore, persistStore, makeId } = require("../store/fitlogiStore");

const router = express.Router();

function buildAuthResponse(user) {
  const userId = String(user._id || user.id);
  const token = jwt.sign(
    { id: userId, email: user.email, name: user.name },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
  return {
    token,
    user: { id: userId, name: user.name, email: user.email },
  };
}

router.post("/register", async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (isMongoConnected()) {
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ message: "User already exists" });
      const user = await User.create({ name, email, password });
      return res.status(201).json({ message: "Registered successfully", ...buildAuthResponse(user) });
    }

    const store = loadStore();
    const exists = store.users.find((u) => u.email === email);
    if (exists) return res.status(400).json({ message: "User already exists" });

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = { _id: makeId(), name, email, password: passwordHash };
    store.users.push(newUser);
    persistStore();
    res.status(201).json({ message: "Registered successfully", ...buildAuthResponse(newUser) });
  } catch (err) {
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    const user = isMongoConnected()
      ? await User.findOne({ email })
      : loadStore().users.find((u) => u.email === email);

    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    res.json(buildAuthResponse(user));
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
});

module.exports = router;
