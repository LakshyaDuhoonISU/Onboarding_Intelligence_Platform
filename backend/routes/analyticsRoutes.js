// analyticsRoutes.js
// Purpose: Define the API routes for all analytics endpoints.

const express = require("express");
const {
  getFunnel,
  getDropoff,
  getRootCause,
} = require("../controllers/analyticsController");

const router = express.Router();

// GET /api/analytics/funnel — returns funnel user counts
router.get("/funnel", getFunnel);

// GET /api/analytics/dropoff — returns drop-off rates between steps
router.get("/dropoff", getDropoff);

// GET /api/analytics/root-cause — returns segment conversion rates
router.get("/root-cause", getRootCause);

module.exports = router;
