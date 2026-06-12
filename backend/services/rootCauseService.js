// rootCauseService.js
// Purpose: Analyze onboarding conversion rates broken down by different user segments.
//
// Segments we analyze:
//   - Device (mobile vs desktop)
//   - Browser (chrome, safari, firefox, etc.)
//   - Country
//   - Traffic Source (Google Ads, Organic, etc.)
//   - Plan Type (Free vs Premium)
//
// Input: None (reads directly from MongoDB)
// Output: { device: {...}, browser: {...}, country: {...}, trafficSource: {...}, planType: {...} }

const OnboardingEvent = require("../models/OnboardingEvent");

/**
 * getConversionBySegment
 * For a given segment field (e.g., "device"), calculates conversion rates.
 *
 * @param {string} segmentField - MongoDB field name to group by (e.g., "device")
 * @param {string|null} projectId - Filter to a specific project
 */
const getConversionBySegment = async (segmentField, projectId = null) => {
  const baseFilter = projectId ? { projectId } : {};

  // Step 1: Find all users who signed up, grouped by the segment field
  const signupEvents = await OnboardingEvent.find({ ...baseFilter, event: "signup" });

  // Build a map: segmentValue -> Set of userIds who signed up
  const signupMap = {};
  for (const event of signupEvents) {
    const segmentValue = event[segmentField] || "Unknown";
    if (!signupMap[segmentValue]) {
      signupMap[segmentValue] = new Set();
    }
    signupMap[segmentValue].add(event.userId);
  }

  // Step 2: Find all users who completed payment, grouped by segment
  const paymentEvents = await OnboardingEvent.find({
    ...baseFilter,
    event: "payment_completed",
  });

  // Build a map: segmentValue -> Set of userIds who paid
  const paymentMap = {};
  for (const event of paymentEvents) {
    const segmentValue = event[segmentField] || "Unknown";
    if (!paymentMap[segmentValue]) {
      paymentMap[segmentValue] = new Set();
    }
    paymentMap[segmentValue].add(event.userId);
  }

  // Step 3: Calculate conversion rate for each segment value
  const result = {};
  for (const segmentValue of Object.keys(signupMap)) {
    const signupCount = signupMap[segmentValue].size;
    const paymentCount = (paymentMap[segmentValue] || new Set()).size;
    const conversionRate =
      signupCount > 0
        ? Math.round((paymentCount / signupCount) * 100 * 10) / 10
        : 0;

    result[segmentValue] = {
      signups: signupCount,
      conversions: paymentCount,
      conversionRate,
    };
  }

  return result;
};

/**
 * getRootCauseAnalysis
 * Runs segment analysis across all key dimensions.
 *
 * @param {string|null} projectId - Filter to a specific project
 */
const getRootCauseAnalysis = async (projectId = null) => {
  // Run all segment analyses in parallel for speed
  const [device, browser, country, trafficSource, planType] = await Promise.all(
    [
      getConversionBySegment("device", projectId),
      getConversionBySegment("browser", projectId),
      getConversionBySegment("country", projectId),
      getConversionBySegment("trafficSource", projectId),
      getConversionBySegment("planType", projectId),
    ]
  );

  return { device, browser, country, trafficSource, planType };
};

module.exports = { getRootCauseAnalysis };
