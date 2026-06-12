// aiController.js
// Purpose: Handle requests for AI-generated insights and PDF downloads.
//
// Flow for generating insights:
//   1. Fetch analytics data (funnel, dropoff, root cause)
//   2. Send data to Gemini
//   3. Save the generated insights to MongoDB (for later download)
//   4. Return the insights to the frontend
//
// Flow for downloading insights as PDF:
//   1. Fetch stored insights from MongoDB
//   2. Generate a PDF using pdfkit
//   3. Stream the PDF back to the client

const { getFunnelMetrics } = require("../services/funnelService");
const { getDropoffRates } = require("../services/dropoffService");
const { getRootCauseAnalysis } = require("../services/rootCauseService");
const { getCohortAnalysis } = require("../services/cohortService");   // Phase 2
const { getJourneyAnalysis } = require("../services/journeyService"); // Phase 2
const { generateInsights } = require("../services/geminiService");
const AiInsight = require("../models/AiInsight");
const PDFDocument = require("pdfkit");

/**
 * getAIInsights
 * POST /api/ai/insights
 * Generates fresh AI insights from ALL analytics data (Phase 2: includes cohort + journey).
 */
const getAIInsights = async (req, res) => {
  try {
    // Step 1: Fetch all 5 analytics dimensions in parallel for speed
    const [funnelMetrics, dropoffRates, rootCauseData, cohortData, journeyData] =
      await Promise.all([
        getFunnelMetrics(),
        getDropoffRates(),
        getRootCauseAnalysis(),
        getCohortAnalysis(),
        getJourneyAnalysis(),
      ]);

    // Step 2: Send all data to the AI for analysis
    const insightText = await generateInsights(
      funnelMetrics,
      dropoffRates,
      rootCauseData,
      cohortData,
      journeyData
    );

    // Step 3: Save the insights to MongoDB so users can download them later
    const savedInsight = await AiInsight.create({
      content: insightText,
      funnelSnapshot: funnelMetrics,
      dropoffSnapshot: dropoffRates,
      generatedAt: new Date(),
    });

    // Step 4: Return insights to the frontend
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
};


/**
 * getAllInsights
 * GET /api/ai/insights
 * Returns a list of all previously generated insight reports.
 */
const getAllInsights = async (req, res) => {
  try {
    // Return all insights, sorted from newest to oldest
    const insights = await AiInsight.find({}).sort({ generatedAt: -1 });
    res.status(200).json(insights);
  } catch (error) {
    console.error("Get All Insights Error:", error);
    res.status(500).json({ error: "Failed to retrieve insights." });
  }
};

/**
 * downloadInsightPDF
 * GET /api/ai/insights/:id/download
 * Generates and streams a PDF of a specific insight report.
 */
const downloadInsightPDF = async (req, res) => {
  try {
    const insight = await AiInsight.findById(req.params.id);
    if (!insight) {
      return res.status(404).json({ error: "Insight not found." });
    }

    // Create a new PDF document
    const doc = new PDFDocument({ margin: 50 });

    // Set HTTP headers so the browser triggers a file download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="onboarding-insights-${req.params.id}.pdf"`
    );

    // Pipe the PDF stream directly to the HTTP response
    doc.pipe(res);

    // --- PDF Content ---
    // Title
    doc
      .fontSize(22)
      .font("Helvetica-Bold")
      .text("Customer Onboarding Intelligence Report", { align: "center" });

    doc.moveDown();

    // Generation date
    doc
      .fontSize(10)
      .font("Helvetica")
      .text(`Generated: ${new Date(insight.generatedAt).toLocaleString()}`, {
        align: "center",
      });

    doc.moveDown(2);

    // Funnel Snapshot section
    doc.fontSize(14).font("Helvetica-Bold").text("Funnel Snapshot");
    doc.moveDown(0.5);
    doc.fontSize(11).font("Helvetica");
    for (const [step, count] of Object.entries(insight.funnelSnapshot)) {
      doc.text(`• ${step.replace(/_/g, " ")}: ${count} users`);
    }

    doc.moveDown(1.5);

    // AI Insights section
    doc.fontSize(14).font("Helvetica-Bold").text("AI-Generated Insights");
    doc.moveDown(0.5);
    doc.fontSize(11).font("Helvetica").text(insight.content, {
      lineGap: 4,
    });

    // Finalize and close the PDF
    doc.end();
  } catch (error) {
    console.error("PDF Download Error:", error);
    res.status(500).json({ error: "Failed to generate PDF." });
  }
};

module.exports = { getAIInsights, getAllInsights, downloadInsightPDF };
