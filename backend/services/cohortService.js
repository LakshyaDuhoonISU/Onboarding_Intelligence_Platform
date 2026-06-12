// cohortService.js
// Purpose: Calculate monthly cohort analytics.
//
// A "cohort" is a group of users who signed up in the same calendar month.
// We measure how many users in each cohort eventually completed payment.
//
// Input:  None (reads directly from MongoDB)
// Output: Array of cohort objects sorted by date
//         [{ cohort: "Jan 2025", users: 120, paidUsers: 30, conversionRate: 25 }, ...]

const OnboardingEvent = require("../models/OnboardingEvent");

/**
 * getCohortAnalysis
 * Groups users by their signup month and calculates conversion rates per cohort.
 *
 * @param {string|null} projectId - Filter to a specific project
 */
const getCohortAnalysis = async (projectId = null) => {
  const baseFilter = projectId ? { projectId } : {};

  // Step 1: Find all signup events
  const signupEvents = await OnboardingEvent.find({ ...baseFilter, event: "signup" });

  // Step 2: Build a map of userId → signup month
  // If a user signed up multiple times, take the earliest timestamp
  const userSignupMonth = {}; // { userId: "Jan 2025" }

  for (const event of signupEvents) {
    const date = new Date(event.timestamp);

    // Format: "Jan 2025"
    const monthLabel = date.toLocaleString("en-US", {
      month: "short",
      year: "numeric",
    });

    // Only store the earliest signup for each user
    if (!userSignupMonth[event.userId]) {
      userSignupMonth[event.userId] = {
        month: monthLabel,
        // Store raw date for sorting later
        sortKey: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      };
    }
  }

  // Step 3: Find all users who completed payment (within the same project)
  const paymentEvents = await OnboardingEvent.find({ ...baseFilter, event: "payment_completed" });

  // Build a Set of userIds who paid — fast lookup
  const paidUserIds = new Set(paymentEvents.map((e) => e.userId));

  // Step 4: Group users into cohorts
  // cohortMap: { "Jan 2025": { users: Set, paidUsers: Set, sortKey: "2025-01" } }
  const cohortMap = {};

  for (const [userId, info] of Object.entries(userSignupMonth)) {
    const { month, sortKey } = info;

    if (!cohortMap[month]) {
      cohortMap[month] = {
        users: new Set(),
        paidUsers: new Set(),
        sortKey,
      };
    }

    // Add user to the cohort
    cohortMap[month].users.add(userId);

    // Check if this user completed payment
    if (paidUserIds.has(userId)) {
      cohortMap[month].paidUsers.add(userId);
    }
  }

  // Step 5: Convert the map into an array and calculate conversion rates
  const cohorts = Object.entries(cohortMap).map(([cohort, data]) => {
    const totalUsers = data.users.size;
    const paidUsers = data.paidUsers.size;
    const conversionRate =
      totalUsers > 0 ? Math.round((paidUsers / totalUsers) * 100 * 10) / 10 : 0;

    return {
      cohort,          // "Jan 2025"
      users: totalUsers,
      paidUsers,
      conversionRate,  // e.g., 25.4
      sortKey: data.sortKey,
    };
  });

  // Step 6: Sort by date (oldest cohort first)
  cohorts.sort((a, b) => a.sortKey.localeCompare(b.sortKey));

  // Remove internal sortKey from the output
  return cohorts.map(({ sortKey, ...rest }) => rest);
};

module.exports = { getCohortAnalysis };
