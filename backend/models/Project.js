// Project.js
// Purpose: MongoDB schema for user projects.
//
// A project is a container for onboarding data.
// Each user can have multiple projects (one per product/app they analyze).
//
// Relationship:
//   User (1) ──── (many) Projects
//   Project (1) ──── (many) OnboardingEvents
//   Project (1) ──── (many) AiInsights

const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    // Reference to the User who owns this project
    // ObjectId links this document to a document in the "users" collection
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Human-readable project name (e.g., "Mobile Banking App")
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
    },

    // Optional description of what this project tracks
    description: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

module.exports = mongoose.model("Project", projectSchema);
