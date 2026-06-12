// AiInsight.js
// Purpose: MongoDB schema for storing AI-generated insight reports.
// This allows users to view and download past reports without regenerating them.

const mongoose = require("mongoose");

const aiInsightSchema = new mongoose.Schema(
  {
    // Which user generated this insight (Phase 3)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Which project this insight belongs to (Phase 3)
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },

    // The full AI-generated text (markdown formatted)
    content: {
      type: String,
      required: true,
    },

    // Snapshot of the funnel at the time of generation (for context in PDF)
    funnelSnapshot: {
      type: Object,
      default: {},
    },

    // Snapshot of drop-off rates at the time of generation
    dropoffSnapshot: {
      type: Object,
      default: {},
    },

    // When this insight was generated
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AiInsight", aiInsightSchema);
