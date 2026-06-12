// geminiService.js
// Purpose: Send analytics data to an AI model via OpenRouter and get back insights.
//
// Why OpenRouter?
//   OpenRouter is a proxy that gives access to many AI models (including Gemini)
//   through a single OpenAI-compatible API. It avoids the Google free-tier quota issues.
//
// API format: OpenAI-compatible (messages array, chat completion style)
// Endpoint: https://openrouter.ai/api/v1/chat/completions
//
// Input:  Funnel metrics, drop-off rates, segment conversion rates
// Output: AI-generated text with Executive Summary, Root Causes, Recommendations, Quick Wins

// The OpenRouter API key is loaded from the .env file
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// The model to use via OpenRouter.
// google/gemma-4-31b-it:free is Google's Gemma 4 31B model — free, high quality, great for analysis.
// Full list of available models: https://openrouter.ai/models
const MODEL = "google/gemma-4-31b-it:free";

/**
 * generateInsights
 * Builds a structured prompt from ALL analytics data and sends it to the AI via OpenRouter.
 *
 * @param {Object} funnelMetrics  - { signup: N, email_verified: N, ... }
 * @param {Object} dropoffRates   - { signup_to_email: 15, ... }
 * @param {Object} rootCauseData  - { device: {...}, country: {...}, ... }
 * @param {Array}  cohortData     - [{ cohort: "Jan 2025", users: 120, paidUsers: 30, conversionRate: 25 }, ...]
 * @param {Object} journeyData    - { journeys: [...], summary: {...} }
 * @returns {Promise<string>}     - AI-generated insight text (markdown formatted)
 */
const generateInsights = async (funnelMetrics, dropoffRates, rootCauseData, cohortData = [], journeyData = {}) => {
  if (!OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not set in the .env file.");
  }

  // Build the enhanced Phase 2 prompt with all analytics dimensions
  const prompt = `
Act as a Senior Product Analytics Consultant advising a SaaS startup.

You have been given comprehensive onboarding analytics data. Analyze all sections and generate actionable insights for Product Managers and Founders.

## 1. Funnel Metrics (unique users at each stage)
${JSON.stringify(funnelMetrics, null, 2)}

## 2. Drop-off Rates Between Stages (% of users lost per step)
${JSON.stringify(dropoffRates, null, 2)}

## 3. Segment Conversion Rates (signup-to-payment %)
${JSON.stringify(rootCauseData, null, 2)}

## 4. Monthly Cohort Analysis (conversion rate per signup month)
${JSON.stringify(cohortData, null, 2)}

## 5. User Journey Analysis (most common paths users take)
${JSON.stringify(journeyData, null, 2)}

---

Please provide a complete analysis in the following structured format:

**1. Executive Summary**
2-3 sentences covering overall onboarding health and most critical issue.

**2. Key Findings**
3-5 specific, data-backed observations from the funnel and segment data.

**3. Root Causes**
For each major drop-off point, explain the likely business reason behind it.

**4. Cohort Trends**
Is onboarding performance improving or declining over time? Which cohort performs best/worst and why?

**5. Journey Insights**
What do the most common user paths reveal about where users get stuck? What does the drop-off journey pattern suggest?

**6. Recommendations**
For each root cause identified, suggest a specific, actionable product or UX improvement.

**7. Quick Wins**
2-3 low-effort, high-impact changes the team can ship within 1 week.

Use simple business language. Avoid technical jargon. Be specific about numbers from the data.
`;


  // Make the API call to OpenRouter using Node's built-in fetch
  // OpenRouter follows the OpenAI chat completions format exactly
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      // OpenRouter recommends these headers for tracking/routing purposes
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Customer Onboarding Intelligence Platform",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  // Parse the JSON response
  const data = await response.json();

  // If the API returned an error status, surface a clear message
  if (!response.ok) {
    const errorMessage = data?.error?.message || `OpenRouter API error: ${response.status} ${response.statusText}`;
    console.error("OpenRouter API Error:", data);

    const err = new Error(errorMessage);
    err.status = response.status;

    if (response.status === 429) {
      err.userMessage = "AI rate limit reached. Please wait a moment and try again.";
    } else if (response.status === 401) {
      err.userMessage = "Invalid OpenRouter API key. Please check OPENROUTER_API_KEY in backend/.env";
    } else {
      err.userMessage = `AI service error: ${errorMessage}`;
    }

    throw err;
  }

  // Extract the generated text from the response
  // OpenAI-compatible format: data.choices[0].message.content
  const generatedText = data?.choices?.[0]?.message?.content;

  if (!generatedText) {
    throw new Error("OpenRouter returned an empty response.");
  }

  return generatedText;
};

module.exports = { generateInsights };
