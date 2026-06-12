// server.js
// Purpose: The main entry point of our Node.js backend server.
//
// This file:
//   1. Loads environment variables
//   2. Connects to MongoDB
//   3. Sets up Express middleware
//   4. Registers all API routes
//   5. Starts the HTTP server

require("dotenv").config(); // Load .env variables

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Import all route modules
const uploadRoutes = require("./routes/uploadRoutes");   // Legacy upload (no auth)
const analyticsRoutes = require("./routes/analyticsRoutes"); // Legacy analytics (no auth)
const aiRoutes = require("./routes/aiRoutes");           // Legacy AI (no auth)
const cohortRoutes = require("./routes/cohortRoutes");   // Legacy cohort (no auth)
const journeyRoutes = require("./routes/journeyRoutes"); // Legacy journey (no auth)
const authRoutes = require("./routes/authRoutes");       // Phase 3: Auth
const projectRoutes = require("./routes/projectRoutes"); // Phase 3: Multi-project

// Initialize the Express app
const app = express();

// Connect to MongoDB before starting the server
connectDB();

// --- Middleware ---
// cors: Allows the React frontend (running on a different port) to call this API
app.use(cors());

// express.json: Parses incoming JSON request bodies
app.use(express.json());

// --- API Routes ---

// Phase 3 routes (authenticated, project-scoped)
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);

// Legacy routes (kept for backward compatibility with old CSV data)
// These still work without authentication
app.use("/api/upload", uploadRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/analytics", cohortRoutes);
app.use("/api/analytics", journeyRoutes);
app.use("/api/ai", aiRoutes);

// Health check route
app.get("/", (req, res) => {
  res.json({ message: "Customer Onboarding Intelligence API is running! 🚀" });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
