// journeyRoutes.js
// Purpose: Define the API route for user journey analysis.

const express = require("express");
const { getJourneys } = require("../controllers/journeyController");

const router = express.Router();

// GET /api/analytics/journeys — returns top 10 user journey paths + summary
router.get("/journeys", getJourneys);

module.exports = router;
