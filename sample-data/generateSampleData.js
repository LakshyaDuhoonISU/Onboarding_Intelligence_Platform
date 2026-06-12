// generateSampleData.js
// Purpose: Script to generate a realistic sample CSV with ~1000 users.
// Run this with: node sample-data/generateSampleData.js
//
// Intentional patterns baked in:
//   - Mobile users: lower KYC completion (~30% less)
//   - Facebook Ads traffic: lower overall conversion
//   - USA users: lower payment completion
//   - Premium plan: higher conversion rate

const fs = require('fs')
const path = require('path')

// --- Configuration ---
const TOTAL_USERS = 1000
const OUTPUT_FILE = path.join(__dirname, 'onboarding_data.csv')

// Possible values for each dimension
const DEVICES = ['mobile', 'desktop']
const BROWSERS = ['chrome', 'safari', 'firefox', 'edge']
const COUNTRIES = ['India', 'USA', 'UK', 'Germany', 'Brazil', 'Australia']
const TRAFFIC_SOURCES = ['Google Ads', 'Facebook Ads', 'Organic', 'Direct', 'Referral']
const PLAN_TYPES = ['Free', 'Premium']

// Ordered funnel steps
const FUNNEL_STEPS = [
  'signup',
  'email_verified',
  'profile_completed',
  'kyc_completed',
  'payment_completed',
]

// Helper: random integer between min and max (inclusive)
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

// Helper: randomly pick one item from an array
const randPick = (arr) => arr[Math.floor(Math.random() * arr.length)]

// Helper: random date between Jan 1 2025 and Jun 30 2025
const randDate = (base) => {
  const start = new Date('2025-01-01T00:00:00')
  const end = new Date('2025-06-30T23:59:59')
  const randomMs = start.getTime() + Math.random() * (end.getTime() - start.getTime())
  return new Date(randomMs)
}

/**
 * calculateCompletionProbability
 * Returns the probability (0 to 1) that a user makes it to the next step.
 * This is where we encode the intentional patterns.
 *
 * @param {string} step - The current funnel step
 * @param {Object} user - User attributes (device, trafficSource, country, planType)
 * @returns {number} probability between 0 and 1
 */
function getStepProbability(step, user) {
  // Base probabilities for each step transition (applied to all users)
  const baseProbabilities = {
    email_verified: 0.85,      // 85% of signups verify email
    profile_completed: 0.76,   // 76% of email-verified complete profile
    kyc_completed: 0.70,       // 70% of profile-completed do KYC
    payment_completed: 0.56,   // 56% of KYC-completed pay
  }

  let prob = baseProbabilities[step] || 1.0

  // --- Intentional Patterns ---

  // Mobile users are worse at KYC (document upload is harder on mobile)
  if (user.device === 'mobile' && step === 'kyc_completed') {
    prob *= 0.60 // 40% reduction for mobile KYC
  }

  // Mobile users also drop off more at profile completion
  if (user.device === 'mobile' && step === 'profile_completed') {
    prob *= 0.80
  }

  // Facebook Ads users have lower intent → lower conversion at every step
  if (user.trafficSource === 'Facebook Ads') {
    prob *= 0.75
  }

  // USA users have lower payment completion (pricing friction?)
  if (user.country === 'USA' && step === 'payment_completed') {
    prob *= 0.65
  }

  // Premium plan users are more motivated → higher conversion
  if (user.planType === 'Premium') {
    prob *= 1.30
    prob = Math.min(prob, 0.97) // Cap at 97% to keep it realistic
  }

  // Free plan users drop off more at payment (makes sense — they're upgrading)
  if (user.planType === 'Free' && step === 'payment_completed') {
    prob *= 0.60
  }

  return Math.max(0.05, Math.min(prob, 0.99)) // Clamp between 5% and 99%
}

/**
 * generateUser
 * Creates a complete user journey with randomized attributes and realistic drop-off.
 */
function generateUser(userId) {
  // Assign random attributes — weighted to create realistic distributions
  const device = Math.random() < 0.55 ? 'mobile' : 'desktop'  // 55% mobile
  const browser = device === 'mobile'
    ? (Math.random() < 0.6 ? 'chrome' : 'safari')  // Mobile: more safari
    : randPick(['chrome', 'firefox', 'edge', 'chrome'])  // Desktop: more chrome

  // Weight countries: India and USA most common
  const countryRoll = Math.random()
  let country
  if (countryRoll < 0.35) country = 'India'
  else if (countryRoll < 0.60) country = 'USA'
  else if (countryRoll < 0.72) country = 'UK'
  else if (countryRoll < 0.82) country = 'Germany'
  else if (countryRoll < 0.92) country = 'Brazil'
  else country = 'Australia'

  // Weight traffic sources
  const sourceRoll = Math.random()
  let trafficSource
  if (sourceRoll < 0.30) trafficSource = 'Google Ads'
  else if (sourceRoll < 0.50) trafficSource = 'Organic'
  else if (sourceRoll < 0.68) trafficSource = 'Facebook Ads'
  else if (sourceRoll < 0.82) trafficSource = 'Direct'
  else trafficSource = 'Referral'

  // Premium users are 20% of signups
  const planType = Math.random() < 0.20 ? 'Premium' : 'Free'

  const user = { device, browser, country, trafficSource, planType }

  // Start with signup timestamp
  const signupTime = randDate()
  const events = []

  // Always add signup
  events.push({
    userId,
    event: 'signup',
    timestamp: signupTime.toISOString(),
    ...user,
  })

  let currentTime = new Date(signupTime)

  // For each subsequent step, check if the user completes it
  for (let i = 1; i < FUNNEL_STEPS.length; i++) {
    const step = FUNNEL_STEPS[i]
    const probability = getStepProbability(step, user)

    if (Math.random() < probability) {
      // User completed this step — add some time gap (5 min to 2 hours)
      const minutesLater = randInt(5, 120)
      currentTime = new Date(currentTime.getTime() + minutesLater * 60 * 1000)

      events.push({
        userId,
        event: step,
        timestamp: currentTime.toISOString(),
        ...user,
      })
    } else {
      // User dropped off — stop generating events for this user
      break
    }
  }

  return events
}

// --- Main Generation Logic ---
console.log(`Generating ${TOTAL_USERS} users...`)

const allRows = []
const csvHeader = 'userId,event,timestamp,device,browser,country,trafficSource,planType'

for (let i = 1; i <= TOTAL_USERS; i++) {
  const userId = `U${String(i).padStart(4, '0')}` // e.g., U0001, U0002
  const userEvents = generateUser(userId)
  allRows.push(...userEvents)
}

// Build CSV string
const csvLines = [
  csvHeader,
  ...allRows.map(
    (row) =>
      `${row.userId},${row.event},${row.timestamp},${row.device},${row.browser},${row.country},${row.trafficSource},${row.planType}`
  ),
]

fs.writeFileSync(OUTPUT_FILE, csvLines.join('\n'), 'utf8')
console.log(`✅ Generated ${allRows.length} events for ${TOTAL_USERS} users`)
console.log(`📄 Saved to: ${OUTPUT_FILE}`)

// Print a quick summary
const countByEvent = {}
for (const row of allRows) {
  countByEvent[row.event] = (countByEvent[row.event] || 0) + 1
}
console.log('\n📊 Event Summary:')
for (const [event, count] of Object.entries(countByEvent)) {
  console.log(`   ${event}: ${count} users`)
}
