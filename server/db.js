const crypto = require("crypto");
const mongoose = require("mongoose");

let mongoConnected = false;
let dbMode = "embedded-seeded-store";
const fallbackJwtSecret = crypto.randomBytes(32).toString("hex");

function getJwtSecret() {
  return process.env.JWT_SECRET || fallbackJwtSecret;
}

function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

function getDbMode() {
  return dbMode;
}

/**
 * Connect to MongoDB when MONGO_URI is explicitly configured and reachable,
 * otherwise activate the embedded pre-seeded runtime store so the API stays
 * available permanently without external DB pauses.
 */
async function connectDatabase() {
  if (process.env.USE_EMBEDDED_DB === "1") {
    mongoConnected = false;
    dbMode = "embedded-seeded-store";
    return dbMode;
  }

  const uri = (process.env.MONGO_URI || "").trim();
  const isLocalUri = /127\.0\.0\.1|localhost/.test(uri);

  if (!uri || (process.env.NODE_ENV === "production" && isLocalUri)) {
    mongoConnected = false;
    dbMode = "embedded-seeded-store";
    return dbMode;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    mongoConnected = true;
    dbMode = "mongodb";
    console.log("Connected to MongoDB");
  } catch (err) {
    mongoConnected = false;
    dbMode = "embedded-seeded-store";
    console.warn("MongoDB unavailable, running with embedded seeded store:", err.message);
  }

  return dbMode;
}

module.exports = {
  connectDatabase,
  isMongoConnected,
  getDbMode,
  getJwtSecret,
};
