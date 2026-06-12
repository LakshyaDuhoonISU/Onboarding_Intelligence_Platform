// projectRoutes.js
// Purpose: All routes that are scoped to a specific project.
//
// Route structure:
//   /api/projects                    → CRUD for projects (list, create)
//   /api/projects/:id                → single project (get, delete)
//   /api/projects/:projectId/upload  → CSV upload for a project
//   /api/projects/:projectId/analytics/funnel   → funnel metrics
//   /api/projects/:projectId/analytics/dropoff  → drop-off rates
//   /api/projects/:projectId/analytics/root-cause
//   /api/projects/:projectId/analytics/cohorts
//   /api/projects/:projectId/analytics/journeys
//   /api/projects/:projectId/ai/insights        → generate/list insights
//   /api/projects/:projectId/ai/insights/:id/download → PDF
//
// All routes are protected — the protect middleware checks the JWT first.
// Then ownership is verified: req.user.id must match project.userId.

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

const { protect } = require("../middleware/authMiddleware");
const { createProject, getProjects, getProject, deleteProject } = require("../controllers/projectController");
const { parseCSV } = require("../utils/csvParser");

const OnboardingEvent = require("../models/OnboardingEvent");
const Project = require("../models/Project");
const AiInsight = require("../models/AiInsight");

const { getFunnelMetrics } = require("../services/funnelService");
const { getDropoffRates } = require("../services/dropoffService");
const { getRootCauseAnalysis } = require("../services/rootCauseService");
const { getCohortAnalysis } = require("../services/cohortService");
const { getJourneyAnalysis } = require("../services/journeyService");
const { generateInsights } = require("../services/geminiService");
const { trainModel, predictSingle, batchPredict, getMetrics, isModelTrained } = require("../services/predictionService"); // Phase 4
const PDFDocument = require("pdfkit");

const router = express.Router();

// --- Multer setup for file uploads ---
// Same as uploadRoutes.js but now project-scoped
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${file.originalname}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed."), false);
    }
  },
});

// ─────────────────────────────────────────────────────────────────
// Helper: Verify that the logged-in user owns the given projectId
// ─────────────────────────────────────────────────────────────────
const verifyProjectOwnership = async (projectId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(projectId)) return null;
  const project = await Project.findById(projectId);
  if (!project) return null;
  if (project.userId.toString() !== userId.toString()) return null;
  return project;
};

// ────────────────────────────────────────────────────
// Project CRUD routes
// ────────────────────────────────────────────────────

// POST /api/projects — Create a new project
router.post("/", protect, createProject);

// GET /api/projects — List all projects for the logged-in user
router.get("/", protect, getProjects);

// GET /api/projects/:id — Get a single project
router.get("/:id", protect, getProject);

// DELETE /api/projects/:id — Delete project + cascade
router.delete("/:id", protect, deleteProject);

// ────────────────────────────────────────────────────
// CSV Upload for a project
// POST /api/projects/:projectId/upload
// ────────────────────────────────────────────────────
router.post("/:projectId/upload", protect, upload.single("csvFile"), async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });

    if (!req.file) return res.status(400).json({ error: "No CSV file uploaded." });

    // Parse CSV into row objects
    const rows = await parseCSV(req.file.path);
    if (rows.length === 0) return res.status(400).json({ error: "CSV file is empty." });

    // Build MongoDB documents with projectId attached
    const documents = rows.map((row) => ({
      projectId: project._id,
      userId: row.userId,
      event: row.event,
      timestamp: new Date(row.timestamp),
      device: row.device,
      browser: row.browser,
      country: row.country,
      trafficSource: row.trafficSource,
      planType: row.planType,
    }));

    // Clear existing events for this project and insert fresh data
    await OnboardingEvent.deleteMany({ projectId: project._id });
    await OnboardingEvent.insertMany(documents);

    // Clean up the uploaded file
    fs.unlinkSync(req.file.path);

    res.status(200).json({
      message: "File uploaded and data saved successfully!",
      recordsInserted: documents.length,
    });
  } catch (error) {
    console.error("Project Upload Error:", error);
    res.status(500).json({ error: "Failed to process the uploaded file." });
  }
});

// ────────────────────────────────────────────────────
// Analytics routes (all project-scoped)
// ────────────────────────────────────────────────────

// GET /api/projects/:projectId/analytics/funnel
router.get("/:projectId/analytics/funnel", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });
    const data = await getFunnelMetrics(project._id);
    res.status(200).json(data);
  } catch (error) {
    console.error("Funnel Error:", error);
    res.status(500).json({ error: "Failed to fetch funnel metrics." });
  }
});

// GET /api/projects/:projectId/analytics/dropoff
router.get("/:projectId/analytics/dropoff", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });
    const data = await getDropoffRates(project._id);
    res.status(200).json(data);
  } catch (error) {
    console.error("Dropoff Error:", error);
    res.status(500).json({ error: "Failed to fetch dropoff rates." });
  }
});

// GET /api/projects/:projectId/analytics/root-cause
router.get("/:projectId/analytics/root-cause", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });
    const data = await getRootCauseAnalysis(project._id);
    res.status(200).json(data);
  } catch (error) {
    console.error("Root Cause Error:", error);
    res.status(500).json({ error: "Failed to fetch root cause analysis." });
  }
});

// GET /api/projects/:projectId/analytics/cohorts
router.get("/:projectId/analytics/cohorts", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });
    const data = await getCohortAnalysis(project._id);
    res.status(200).json(data);
  } catch (error) {
    console.error("Cohort Error:", error);
    res.status(500).json({ error: "Failed to fetch cohort analysis." });
  }
});

// GET /api/projects/:projectId/analytics/journeys
router.get("/:projectId/analytics/journeys", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });
    const data = await getJourneyAnalysis(project._id);
    res.status(200).json(data);
  } catch (error) {
    console.error("Journey Error:", error);
    res.status(500).json({ error: "Failed to fetch journey analysis." });
  }
});

// ────────────────────────────────────────────────────
// AI Insights routes (project-scoped)
// ────────────────────────────────────────────────────

// POST /api/projects/:projectId/ai/insights — Generate and save AI insights
router.post("/:projectId/ai/insights", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });

    const pid = project._id;

    // Fetch all analytics data in parallel
    const [funnelMetrics, dropoffRates, rootCauseData, cohortData, journeyData] =
      await Promise.all([
        getFunnelMetrics(pid),
        getDropoffRates(pid),
        getRootCauseAnalysis(pid),
        getCohortAnalysis(pid),
        getJourneyAnalysis(pid),
      ]);

    // Generate AI insights
    const insightText = await generateInsights(
      funnelMetrics, dropoffRates, rootCauseData, cohortData, journeyData
    );

    // Save to database
    const savedInsight = await AiInsight.create({
      userId: req.user._id,
      projectId: project._id,
      content: insightText,
      funnelSnapshot: funnelMetrics,
      dropoffSnapshot: dropoffRates,
      generatedAt: new Date(),
    });

    res.status(200).json({
      id: savedInsight._id,
      insights: insightText,
      generatedAt: savedInsight.generatedAt,
    });
  } catch (error) {
    console.error("AI Insights Error:", error);
    const userError = error.userMessage || "Failed to generate AI insights.";
    const statusCode = error.status === 429 ? 429 : 500;
    res.status(statusCode).json({ error: userError });
  }
});

// GET /api/projects/:projectId/ai/insights — List all insights for a project
router.get("/:projectId/ai/insights", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });

    const insights = await AiInsight.find({ projectId: project._id }).sort({ generatedAt: -1 });
    res.status(200).json(insights);
  } catch (error) {
    console.error("Get Insights Error:", error);
    res.status(500).json({ error: "Failed to retrieve insights." });
  }
});

// GET /api/projects/:projectId/ai/insights/:id/download — Download PDF
router.get("/:projectId/ai/insights/:id/download", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });

    const insight = await AiInsight.findOne({
      _id: req.params.id,
      projectId: project._id,
    });

    if (!insight) return res.status(404).json({ error: "Insight not found." });

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="insights-${req.params.id}.pdf"`
    );
    doc.pipe(res);

    doc.fontSize(22).font("Helvetica-Bold").text("Customer Onboarding Intelligence Report", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).font("Helvetica").text(`Project: ${project.name}`, { align: "center" });
    doc.fontSize(10).text(`Generated: ${new Date(insight.generatedAt).toLocaleString()}`, { align: "center" });
    doc.moveDown(2);

    doc.fontSize(14).font("Helvetica-Bold").text("Funnel Snapshot");
    doc.moveDown(0.5);
    doc.fontSize(11).font("Helvetica");
    for (const [step, count] of Object.entries(insight.funnelSnapshot)) {
      doc.text(`• ${step.replace(/_/g, " ")}: ${count} users`);
    }

    doc.moveDown(1.5);
    doc.fontSize(14).font("Helvetica-Bold").text("AI-Generated Insights");
    doc.moveDown(0.5);
    doc.fontSize(11).font("Helvetica").text(insight.content, { lineGap: 4 });
    doc.end();
  } catch (error) {
    console.error("PDF Download Error:", error);
    res.status(500).json({ error: "Failed to generate PDF." });
  }
});

// ────────────────────────────────────────────────────────────────
// Phase 4: Predictive Analytics routes (project-scoped)
// ────────────────────────────────────────────────────────────────

// POST /api/projects/:projectId/ml/train
// Train the ML model using this project's event data.
// Returns model metrics after training completes.
router.post("/:projectId/ml/train", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });

    console.log(`[ML] Training model for project: ${project.name}`);

    // trainModel writes dataset to temp file and runs Python trainModel.py
    const result = await trainModel(project._id);

    res.status(200).json(result);
  } catch (error) {
    console.error("ML Train Error:", error);
    res.status(500).json({ error: error.message || "Failed to train model." });
  }
});

// GET /api/projects/:projectId/ml/metrics
// Get the saved model performance metrics and feature importance.
// Returns null if model hasn't been trained yet.
router.get("/:projectId/ml/metrics", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });

    const metrics = getMetrics();

    if (!metrics) {
      return res.status(404).json({ error: "Model not trained yet.", trained: false });
    }

    res.status(200).json({ trained: true, ...metrics });
  } catch (error) {
    console.error("ML Metrics Error:", error);
    res.status(500).json({ error: "Failed to fetch metrics." });
  }
});

// POST /api/projects/:projectId/predict
// Predict onboarding completion for a single user's feature set.
// Body: { device, browser, country, trafficSource, planType }
router.post("/:projectId/predict", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });

    if (!isModelTrained()) {
      return res.status(400).json({ error: "Model not trained yet. Please train the model first.", trained: false });
    }

    const { device, browser, country, trafficSource, planType } = req.body;

    if (!device || !browser || !country || !trafficSource || !planType) {
      return res.status(400).json({ error: "All 5 features are required: device, browser, country, trafficSource, planType." });
    }

    const prediction = await predictSingle({ device, browser, country, trafficSource, planType });

    res.status(200).json(prediction);
  } catch (error) {
    console.error("Predict Error:", error);
    res.status(500).json({ error: error.message || "Prediction failed." });
  }
});

// GET /api/projects/:projectId/high-risk-users
// Batch-predict all users in the project and return the top 50 highest-risk ones.
router.get("/:projectId/high-risk-users", protect, async (req, res) => {
  try {
    const project = await verifyProjectOwnership(req.params.projectId, req.user._id);
    if (!project) return res.status(403).json({ error: "Forbidden or project not found." });

    if (!isModelTrained()) {
      return res.status(400).json({ error: "Model not trained yet. Please train the model first.", trained: false });
    }

    // Run batch prediction for all users in this project
    const allPredictions = await batchPredict(project._id);

    // Return top 50 highest-risk users (already sorted by probability ascending)
    const top50 = allPredictions.slice(0, 50);

    // Also compute risk distribution summary for the pie chart
    const distribution = { High: 0, Medium: 0, Low: 0 };
    for (const p of allPredictions) {
      distribution[p.riskLevel] = (distribution[p.riskLevel] || 0) + 1;
    }

    res.status(200).json({
      users: top50,
      totalUsers: allPredictions.length,
      distribution,
    });
  } catch (error) {
    console.error("High Risk Users Error:", error);
    res.status(500).json({ error: error.message || "Failed to fetch high-risk users." });
  }
});

module.exports = router;
