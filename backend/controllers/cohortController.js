// cohortController.js
// Purpose: Handle HTTP requests for cohort analysis data.

const { getCohortAnalysis } = require("../services/cohortService");

/**
 * getCohorts
 * GET /api/analytics/cohorts
 * Returns monthly cohort conversion statistics.
 */
const getCohorts = async (req, res) => {
  try {
    const cohorts = await getCohortAnalysis();
    res.status(200).json(cohorts);
  } catch (error) {
    console.error("Cohort Analysis Error:", error);
    res.status(500).json({ error: "Failed to calculate cohort analysis." });
  }
};

module.exports = { getCohorts };
