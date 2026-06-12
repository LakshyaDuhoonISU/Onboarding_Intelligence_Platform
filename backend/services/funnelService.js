// funnelService.js
// Purpose: Calculate how many users completed each step of the onboarding funnel.
//
// Phase 3 Update: accepts a projectId to filter data per project.
//
// Input:  projectId (MongoDB ObjectId string) — filters events to this project
// Output: { signup: N, email_verified: N, profile_completed: N, kyc_completed: N, payment_completed: N }

const OnboardingEvent = require("../models/OnboardingEvent");

// The ordered steps in our onboarding funnel
const FUNNEL_STEPS = [
  "signup",
  "email_verified",
  "profile_completed",
  "kyc_completed",
  "payment_completed",
];

/**
 * getFunnelMetrics
 * For each funnel step, counts how many UNIQUE users completed that step.
 *
 * @param {string|null} projectId - Filter to a specific project (null = all data)
 */
const getFunnelMetrics = async (projectId = null) => {
  const metrics = {};

  // Build the base filter — include projectId filter if provided
  const baseFilter = projectId ? { projectId } : {};

  for (const step of FUNNEL_STEPS) {
    // Find all unique userIds who have this event (within the project)
    const uniqueUsers = await OnboardingEvent.distinct("userId", {
      ...baseFilter,
      event: step,
    });

    metrics[step] = uniqueUsers.length;
  }

  return metrics;
};

module.exports = { getFunnelMetrics, FUNNEL_STEPS };
