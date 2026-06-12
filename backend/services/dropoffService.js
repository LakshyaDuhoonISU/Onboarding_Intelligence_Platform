// dropoffService.js
// Purpose: Calculate the percentage of users who DROP OFF between each funnel step.
//
// Drop-off = users who completed step N but NOT step N+1.
// Drop-off % = ((step_N_users - step_N+1_users) / step_N_users) * 100
//
// Input: Funnel metrics object (from funnelService)
// Output: { signup_to_email: 15, email_to_profile: 23.5, ... }

const { getFunnelMetrics } = require("./funnelService");

/**
 * getDropoffRates
 * Calculates the percentage drop-off between consecutive funnel steps.
 *
 * @param {string|null} projectId - Filter to a specific project (null = all data)
 */
const getDropoffRates = async (projectId = null) => {
  // First, get the user counts for each funnel step (filtered by project)
  const metrics = await getFunnelMetrics(projectId);

  // Define the step-to-step transitions we care about
  const transitions = [
    { from: "signup", to: "email_verified", key: "signup_to_email" },
    { from: "email_verified", to: "profile_completed", key: "email_to_profile" },
    { from: "profile_completed", to: "kyc_completed", key: "profile_to_kyc" },
    { from: "kyc_completed", to: "payment_completed", key: "kyc_to_payment" },
  ];

  const dropoffs = {};

  for (const transition of transitions) {
    const fromCount = metrics[transition.from];
    const toCount = metrics[transition.to];

    if (fromCount === 0) {
      // Avoid division by zero
      dropoffs[transition.key] = 0;
    } else {
      // Calculate what percentage of users from the previous step did NOT reach the next step
      const dropoffPercent = ((fromCount - toCount) / fromCount) * 100;
      // Round to 1 decimal place for readability
      dropoffs[transition.key] = Math.round(dropoffPercent * 10) / 10;
    }
  }

  // dropoffs looks like: { signup_to_email: 15, email_to_profile: 23.5, ... }
  return dropoffs;
};

module.exports = { getDropoffRates };
