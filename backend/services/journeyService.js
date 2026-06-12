// journeyService.js
// Purpose: Analyze the actual paths users take through the onboarding funnel.
//
// Unlike funnel analysis (which assumes a single linear path),
// journey analysis captures the real sequence of events each user completed.
//
// Input:  None (reads directly from MongoDB)
// Output: Array of top 10 journeys with user counts and percentages
//         [{ journey: "signup → email_verified", users: 250, percentage: 25 }, ...]

const OnboardingEvent = require("../models/OnboardingEvent");

/**
 * getJourneyAnalysis
 * Builds a journey string for each user by sorting their events by timestamp.
 *
 * @param {string|null} projectId - Filter to a specific project
 */
const getJourneyAnalysis = async (projectId = null) => {
  const baseFilter = projectId ? { projectId } : {};

  // Step 1: Fetch all events, filtered by project if provided
  const allEvents = await OnboardingEvent.find(baseFilter).sort({ userId: 1, timestamp: 1 });

  // Step 2: Group events by userId
  // userEventsMap: { userId: [event1, event2, ...] }
  const userEventsMap = {};

  for (const event of allEvents) {
    if (!userEventsMap[event.userId]) {
      userEventsMap[event.userId] = [];
    }
    userEventsMap[event.userId].push(event);
  }

  // Step 3: For each user, sort their events by timestamp and build a journey string
  // Example: "signup → email_verified → profile_completed"
  const journeyCounts = {}; // { "signup → email_verified": 250, ... }
  const totalUsers = Object.keys(userEventsMap).length;

  for (const [userId, events] of Object.entries(userEventsMap)) {
    // Sort events by timestamp (ascending — earliest first)
    events.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    // Extract just the event names and deduplicate (in case of duplicate events)
    const seenEvents = new Set();
    const uniqueEvents = [];
    for (const e of events) {
      if (!seenEvents.has(e.event)) {
        seenEvents.add(e.event);
        uniqueEvents.push(e.event);
      }
    }

    // Build the journey string using arrows for readability
    const journeyString = uniqueEvents.join(" → ");

    // Count how many users followed this exact path
    journeyCounts[journeyString] = (journeyCounts[journeyString] || 0) + 1;
  }

  // Step 4: Sort journeys by user count (most common first) and take top 10
  const sortedJourneys = Object.entries(journeyCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  // Step 5: Build the result array with percentages
  const journeys = sortedJourneys.map(([journey, users]) => ({
    journey,
    users,
    percentage: totalUsers > 0 ? Math.round((users / totalUsers) * 100 * 10) / 10 : 0,
  }));

  // Step 6: Also compute summary stats for KPI cards
  const fullJourneyStr =
    "signup → email_verified → profile_completed → kyc_completed → payment_completed";

  const fullConversionJourney = journeyCounts[fullJourneyStr] || 0;
  const fullConversionPercent =
    totalUsers > 0 ? Math.round((fullConversionJourney / totalUsers) * 100 * 10) / 10 : 0;

  // Immediate drop-off = users who only signed up and did nothing else
  const signupOnlyJourney = journeyCounts["signup"] || 0;
  const immediateDropoffPercent =
    totalUsers > 0 ? Math.round((signupOnlyJourney / totalUsers) * 100 * 10) / 10 : 0;

  // Average journey length = average number of steps completed per user
  const totalSteps = Object.entries(journeyCounts).reduce((sum, [journey, count]) => {
    const steps = journey.split(" → ").length;
    return sum + steps * count;
  }, 0);
  const avgJourneyLength =
    totalUsers > 0 ? Math.round((totalSteps / totalUsers) * 10) / 10 : 0;

  return {
    journeys,
    summary: {
      totalUsers,
      fullConversionPercent,
      immediateDropoffPercent,
      avgJourneyLength,
      mostCommonJourney: journeys[0]?.journey || "N/A",
    },
  };
};

module.exports = { getJourneyAnalysis };
