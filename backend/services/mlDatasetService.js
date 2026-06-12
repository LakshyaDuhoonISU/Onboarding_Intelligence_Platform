// mlDatasetService.js
// Purpose: Convert raw onboarding events (from MongoDB) into a user-level dataset
//          suitable for training a machine learning model.
//
// Why this is needed:
//   MongoDB stores one document per event (e.g., signup, email_verified, payment_completed).
//   Machine learning models need one row per USER, with their features and outcome.
//
// Input:  projectId (MongoDB ObjectId) — filters events to a project
// Output: Array of user-level records
//         [{ userId, device, browser, country, trafficSource, planType, completedOnboarding }]

const OnboardingEvent = require("../models/OnboardingEvent");

/**
 * buildMLDataset
 * Converts event-level MongoDB data into user-level training records.
 *
 * @param {string|null} projectId - Filter to a specific project's events
 * @returns {Array} - User-level dataset ready for ML training
 */
const buildMLDataset = async (projectId = null) => {
  // Step 1: Build the filter — include projectId if provided
  const filter = projectId ? { projectId } : {};

  // Step 2: Fetch all events for this project
  // We need ALL events to determine which users completed onboarding
  const allEvents = await OnboardingEvent.find(filter).lean();

  if (allEvents.length === 0) {
    return [];
  }

  // Step 3: Group events by userId
  // userEventsMap: { userId: [event1, event2, ...] }
  const userEventsMap = {};
  for (const event of allEvents) {
    if (!userEventsMap[event.userId]) {
      userEventsMap[event.userId] = [];
    }
    userEventsMap[event.userId].push(event);
  }

  // Step 4: Build one record per user
  const dataset = [];

  for (const [userId, events] of Object.entries(userEventsMap)) {
    // Step 4a: Get features from the signup event
    // Why signup? Because it's the FIRST event — these are the user's initial conditions.
    // These are the features we know BEFORE they potentially drop off.
    const signupEvent = events.find((e) => e.event === "signup");

    if (!signupEvent) {
      // Skip users with no signup event (shouldn't happen but just in case)
      continue;
    }

    // Extract features from signup event
    const device       = signupEvent.device       || "Unknown";
    const browser      = signupEvent.browser      || "Unknown";
    const country      = signupEvent.country      || "Unknown";
    const trafficSource = signupEvent.trafficSource || "Unknown";
    const planType     = signupEvent.planType      || "Unknown";

    // Step 4b: Determine the target variable
    // Did this user complete onboarding (reach payment_completed)?
    // completedOnboarding = 1 (YES) or 0 (NO)
    const hasPayment = events.some((e) => e.event === "payment_completed");
    const completedOnboarding = hasPayment ? 1 : 0;

    dataset.push({
      userId,
      device,
      browser,
      country,
      trafficSource,
      planType,
      completedOnboarding, // This is what the model learns to predict
    });
  }

  console.log(
    `[mlDatasetService] Built dataset: ${dataset.length} users ` +
    `(${dataset.filter((u) => u.completedOnboarding === 1).length} completed, ` +
    `${dataset.filter((u) => u.completedOnboarding === 0).length} dropped off)`
  );

  return dataset;
};

module.exports = { buildMLDataset };
