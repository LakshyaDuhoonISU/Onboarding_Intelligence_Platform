// OnboardingEvent.js
// Purpose: Defines the structure (schema) of a single onboarding event document in MongoDB.
// Think of this as defining the "shape" of data we store.

const mongoose = require("mongoose");

// Each document in the "onboardingevents" collection will follow this schema.
const onboardingEventSchema = new mongoose.Schema(
  {
    // Which project this event belongs to (added in Phase 3)
    // Optional so legacy data (uploaded before auth) still works
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },

    // The unique identifier for a user (e.g., "U001")
    userId: {
      type: String,
      required: true,
    },

    // The action the user performed (e.g., "signup", "email_verified")
    // Only these specific events are allowed.
    event: {
      type: String,
      required: true,
      enum: [
        "signup",
        "email_verified",
        "profile_completed",
        "kyc_completed",
        "payment_completed",
      ],
    },

    // When the event occurred
    timestamp: {
      type: Date,
      required: true,
    },

    // The device the user was on (mobile or desktop)
    device: {
      type: String,
      enum: ["mobile", "desktop"],
    },

    // The browser they used (chrome, safari, firefox, etc.)
    browser: {
      type: String,
    },

    // The country of the user
    country: {
      type: String,
    },

    // Where the user came from (e.g., "Google Ads", "Organic")
    trafficSource: {
      type: String,
    },

    // The pricing plan the user is on (Free or Premium)
    planType: {
      type: String,
      enum: ["Free", "Premium"],
    },
  },
  {
    // Automatically adds "createdAt" and "updatedAt" fields
    timestamps: true,
  }
);

// Export the model so other files can use it to query the database
module.exports = mongoose.model("OnboardingEvent", onboardingEventSchema);
