// analyticsController.js
// Purpose: Orchestrate analytics calculations and return them as API responses.
//
// This controller ties together all three analytics services:
//   - funnelService → how many users at each step
//   - dropoffService → where users are falling off
//   - rootCauseService → which segments are underperforming

const { getFunnelMetrics } = require("../services/funnelService");
const { getDropoffRates } = require("../services/dropoffService");
const { getRootCauseAnalysis } = require("../services/rootCauseService");

/**
 * getFunnel
 * GET /api/analytics/funnel
 * Returns user counts for each funnel step.
 */
const getFunnel = async (req, res) => {
  try {
    const funnel = await getFunnelMetrics();
    res.status(200).json(funnel);
  } catch (error) {
    console.error("Funnel Error:", error);
    res.status(500).json({ error: "Failed to calculate funnel metrics." });
  }
};

/**
 * getDropoff
 * GET /api/analytics/dropoff
 * Returns drop-off percentages between each funnel step.
 */
const getDropoff = async (req, res) => {
  try {
    const dropoffs = await getDropoffRates();
    res.status(200).json(dropoffs);
  } catch (error) {
    console.error("Dropoff Error:", error);
    res.status(500).json({ error: "Failed to calculate drop-off rates." });
  }
};

/**
 * getRootCause
 * GET /api/analytics/root-cause
 * Returns segment-wise conversion rates (device, browser, country, etc.)
 */
const getRootCause = async (req, res) => {
  try {
    const analysis = await getRootCauseAnalysis();
    res.status(200).json(analysis);
  } catch (error) {
    console.error("Root Cause Error:", error);
    res.status(500).json({ error: "Failed to calculate root cause analysis." });
  }
};

module.exports = { getFunnel, getDropoff, getRootCause };
