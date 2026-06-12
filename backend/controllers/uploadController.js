// uploadController.js
// Purpose: Handle CSV file uploads, parse the data, and save it to MongoDB.
//
// Flow:
//   1. Receive uploaded file (Multer puts it in /uploads)
//   2. Parse the CSV into an array of row objects
//   3. Transform each row into a MongoDB document
//   4. Bulk-save all documents to the database
//   5. Return a success response

const OnboardingEvent = require("../models/OnboardingEvent");
const { parseCSV } = require("../utils/csvParser");
const fs = require("fs");

/**
 * uploadCSV
 * Express route handler for POST /api/upload
 */
const uploadCSV = async (req, res) => {
  try {
    // req.file is provided by Multer middleware (see uploadRoutes.js)
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const filePath = req.file.path; // e.g., "backend/uploads/onboarding_data.csv"

    // Step 1: Parse the CSV file into an array of plain objects
    const rows = await parseCSV(filePath);

    if (rows.length === 0) {
      return res.status(400).json({ error: "CSV file is empty." });
    }

    // Step 2: Transform CSV rows into the format expected by our MongoDB schema
    // CSV has string timestamps — we convert them to JavaScript Date objects
    const documents = rows.map((row) => ({
      userId: row.userId,
      event: row.event,
      timestamp: new Date(row.timestamp),
      device: row.device,
      browser: row.browser,
      country: row.country,
      trafficSource: row.trafficSource,
      planType: row.planType,
    }));

    // Step 3: Clear existing data and insert fresh data
    // This makes re-uploading a new CSV file work cleanly
    await OnboardingEvent.deleteMany({});
    await OnboardingEvent.insertMany(documents);

    // Step 4: Clean up — delete the uploaded file from disk after processing
    fs.unlinkSync(filePath);

    // Step 5: Respond with success
    res.status(200).json({
      message: "File uploaded and data saved successfully!",
      recordsInserted: documents.length,
    });
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({ error: "Failed to process the uploaded file." });
  }
};

module.exports = { uploadCSV };
