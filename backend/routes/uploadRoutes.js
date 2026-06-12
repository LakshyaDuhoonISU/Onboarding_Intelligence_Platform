// uploadRoutes.js
// Purpose: Define the API route for handling CSV file uploads.
// We use Multer middleware to handle multipart/form-data (file uploads).

const express = require("express");
const multer = require("multer");
const path = require("path");
const { uploadCSV } = require("../controllers/uploadController");

const router = express.Router();

// Configure Multer — it handles file saving to disk
const storage = multer.diskStorage({
  // Where to save uploaded files
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../uploads/"));
  },
  // What to name the file (timestamp + original name to avoid conflicts)
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// Only accept CSV files
const fileFilter = (req, file, cb) => {
  if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
    cb(null, true); // Accept the file
  } else {
    cb(new Error("Only CSV files are allowed!"), false); // Reject the file
  }
};

const upload = multer({ storage, fileFilter });

// POST /api/upload
// The "csvFile" key must match what the frontend sends in the FormData
router.post("/", upload.single("csvFile"), uploadCSV);

module.exports = router;
