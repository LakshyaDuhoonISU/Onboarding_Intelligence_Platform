// cohortRoutes.js
// Purpose: Define the API route for cohort analysis.

const express = require("express");
const { getCohorts } = require("../controllers/cohortController");

const router = express.Router();

// GET /api/analytics/cohorts — returns monthly cohort conversion data
router.get("/cohorts", getCohorts);

module.exports = router;
