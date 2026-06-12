// journeyController.js
// Purpose: Handle HTTP requests for user journey analysis data.

const { getJourneyAnalysis } = require("../services/journeyService");

/**
 * getJourneys
 * GET /api/analytics/journeys
 * Returns top 10 user journey paths and summary KPIs.
 */
const getJourneys = async (req, res) => {
  try {
    const data = await getJourneyAnalysis();
    res.status(200).json(data);
  } catch (error) {
    console.error("Journey Analysis Error:", error);
    res.status(500).json({ error: "Failed to calculate journey analysis." });
  }
};

module.exports = { getJourneys };
