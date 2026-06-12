// aiRoutes.js
// Purpose: Define the API routes for AI insight generation and PDF download.

const express = require("express");
const {
  getAIInsights,
  getAllInsights,
  downloadInsightPDF,
} = require("../controllers/aiController");

const router = express.Router();

// POST /api/ai/insights — generate fresh AI insights from current data
router.post("/insights", getAIInsights);

// GET /api/ai/insights — list all previously saved insight reports
router.get("/insights", getAllInsights);

// GET /api/ai/insights/:id/download — download a specific report as PDF
router.get("/insights/:id/download", downloadInsightPDF);

module.exports = router;
