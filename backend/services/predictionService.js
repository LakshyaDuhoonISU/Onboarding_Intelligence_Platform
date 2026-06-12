// predictionService.js
// Purpose: Bridge between Node.js and Python ML scripts.
//
// Flow:
//   1. Calls mlDatasetService to get training data from MongoDB
//   2. Writes data to OS temp dir (NOT inside backend/ — avoids nodemon restarts)
//   3. Spawns the Python script as a child process using child_process.execFile
//   4. Captures its stdout (which is JSON)
//   5. Returns the parsed result
//
// Key design decisions:
//   - Temp files go in os.tmpdir() so nodemon never sees them
//   - Python path is detected once at startup using absolute paths (conda-safe)
//   - All Python calls are async — never blocks the event loop

const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { buildMLDataset } = require("./mlDatasetService");

// ──────────────────────────────────────────────────────────────
// Paths
// ──────────────────────────────────────────────────────────────
const BACKEND_DIR    = path.join(__dirname, "..");  // backend/
const ML_DIR         = path.join(BACKEND_DIR, "ml");
const TRAIN_SCRIPT   = path.join(ML_DIR, "trainModel.py");
const PREDICT_SCRIPT = path.join(ML_DIR, "predict.py");
const METRICS_FILE   = path.join(ML_DIR, "metrics.json");

// ✅ Use OS temp dir for runtime files — nodemon won't watch this
// This prevents the server from restarting when batch prediction writes files
const TEMP_DIR = os.tmpdir();

// ──────────────────────────────────────────────────────────────
// Python Executable Detection
//
// Problem: When nodemon spawns Node.js, it may NOT inherit the conda
// shell PATH. So `python3` resolves to macOS system Python (no pandas).
//
// Fix: Try absolute paths first. /opt/anaconda3/bin/python3 works
// regardless of shell PATH.
// ──────────────────────────────────────────────────────────────

const PYTHON_CANDIDATES = [
  "/opt/anaconda3/bin/python3",
  "/opt/anaconda3/bin/python",
  `${os.homedir()}/anaconda3/bin/python3`,
  `${os.homedir()}/miniconda3/bin/python3`,
  `${os.homedir()}/opt/anaconda3/bin/python3`,
  "/opt/homebrew/bin/python3",
  "/usr/local/bin/python3",
  "python3",
  "python",
];

// Cached Python path — detected once at startup
let _pythonCmd = null;

/**
 * detectPythonCmd
 * Async: probes each Python candidate by trying to import our packages.
 * Caches the result so this only runs once per server start.
 */
const detectPythonCmd = () => {
  return new Promise((resolve, reject) => {
    let index = 0;

    const tryNext = () => {
      if (index >= PYTHON_CANDIDATES.length) {
        return reject(new Error(
          "No Python found with pandas + scikit-learn + joblib. " +
          "Run: pip install pandas scikit-learn joblib numpy"
        ));
      }

      const candidate = PYTHON_CANDIDATES[index++];

      execFile(candidate, ["-c", "import pandas, sklearn, joblib"], { timeout: 8000 }, (err) => {
        if (err) {
          tryNext(); // This candidate doesn't have the packages — try next
        } else {
          _pythonCmd = candidate;
          console.log(`[predictionService] ✅ Python detected: ${candidate}`);
          resolve(candidate);
        }
      });
    };

    tryNext();
  });
};

/**
 * getPythonCmd
 * Returns the cached Python cmd, or detects it first if not yet found.
 */
const getPythonCmd = async () => {
  if (_pythonCmd) return _pythonCmd;
  return detectPythonCmd();
};

// ──────────────────────────────────────────────────────────────
// Core helper: run a Python script and capture its stdout
// ──────────────────────────────────────────────────────────────

/**
 * runPython
 * Executes a Python script and returns its stdout as a string.
 *
 * @param {string} scriptPath - Absolute path to the .py file
 * @param {string[]} args     - Command line arguments for the script
 * @returns {Promise<string>} - stdout from the script (JSON string)
 */
const runPython = async (scriptPath, args = []) => {
  const pythonCmd = await getPythonCmd(); // Async — no event loop blocking

  return new Promise((resolve, reject) => {
    const options = {
      timeout: 120000,                   // 2 minutes — batch prediction of 1000 users
      maxBuffer: 10 * 1024 * 1024,       // 10MB buffer for large batch results
    };

    execFile(pythonCmd, [scriptPath, ...args], options, (error, stdout, stderr) => {
      // Python's stderr = our print() debug messages → show in Node console
      if (stderr && stderr.trim()) {
        console.log("[Python]", stderr.trim());
      }

      if (error) {
        // If the script printed a JSON error to stdout, use that message
        if (stdout && stdout.trim().startsWith("{")) {
          try {
            const parsed = JSON.parse(stdout.trim());
            if (parsed.error) return reject(new Error(parsed.error));
          } catch {}
        }
        return reject(new Error(`Python script failed: ${error.message}`));
      }

      resolve(stdout.trim());
    });
  });
};

// ──────────────────────────────────────────────────────────────
// Public API
// ──────────────────────────────────────────────────────────────

/**
 * trainModel
 * Trains the ML model using data from MongoDB (for a specific project).
 *
 * Flow:
 *   MongoDB events → buildMLDataset → user-level records
 *   → write to OS temp file → Python trainModel.py → metrics
 *
 * @param {string|null} projectId
 * @returns {Promise<Object>} - { success: true, metrics: { accuracy, f1Score, ... } }
 */
const trainModel = async (projectId = null) => {
  console.log("[predictionService] Building ML dataset...");
  const dataset = await buildMLDataset(projectId);

  if (dataset.length === 0) {
    throw new Error("No data available for training. Upload a CSV file first.");
  }
  if (dataset.length < 10) {
    throw new Error(`Not enough data to train (${dataset.length} users). Need at least 10.`);
  }

  // Write to OS temp dir (not backend/temp/) so nodemon won't restart
  const datasetFile = path.join(TEMP_DIR, "onboarding_dataset.json");
  fs.writeFileSync(datasetFile, JSON.stringify(dataset, null, 2));
  console.log(`[predictionService] Dataset written: ${dataset.length} users → ${datasetFile}`);

  // Tell trainModel.py where to read the dataset from
  // We set an environment variable so the Python script knows the path
  const origDatasetPath = path.join(BACKEND_DIR, "temp", "dataset.json");

  // trainModel.py reads from backend/temp/dataset.json by default
  // Copy file there for compatibility (but use a symlink-free copy)
  const backendTempDir = path.join(BACKEND_DIR, "temp");
  if (!fs.existsSync(backendTempDir)) fs.mkdirSync(backendTempDir, { recursive: true });
  fs.writeFileSync(origDatasetPath, JSON.stringify(dataset, null, 2));

  console.log("[predictionService] Starting Python training...");
  const stdout = await runPython(TRAIN_SCRIPT);

  const result = JSON.parse(stdout);
  if (!result.success) {
    throw new Error(result.error || "Training failed");
  }

  console.log("[predictionService] ✅ Training complete!");
  return result;
};

/**
 * predictSingle
 * Predict onboarding completion for a single user feature profile.
 *
 * @param {Object} features - { device, browser, country, trafficSource, planType }
 * @returns {Promise<Object>} - { completionProbability, riskLevel }
 */
const predictSingle = async (features) => {
  // Write input to OS temp dir (not backend/ — avoids nodemon restart)
  const inputFile = path.join(TEMP_DIR, `predict_single_${Date.now()}.json`);
  fs.writeFileSync(inputFile, JSON.stringify([{ userId: "single_prediction", ...features }]));

  try {
    const stdout = await runPython(PREDICT_SCRIPT, [inputFile]);
    const results = JSON.parse(stdout);
    if (!results || results.length === 0) throw new Error("No prediction result returned.");
    const { completionProbability, riskLevel } = results[0];
    return { completionProbability, riskLevel };
  } finally {
    // Clean up temp file
    try { fs.unlinkSync(inputFile); } catch {}
  }
};

/**
 * batchPredict
 * Predict for ALL users in a project. Returns sorted by risk (highest first).
 *
 * @param {string|null} projectId
 * @returns {Promise<Array>}
 */
const batchPredict = async (projectId = null) => {
  const dataset = await buildMLDataset(projectId);
  if (dataset.length === 0) return [];

  // ✅ Write to OS temp dir so nodemon NEVER sees this file
  const batchFile = path.join(TEMP_DIR, `onboarding_batch_${Date.now()}.json`);
  fs.writeFileSync(batchFile, JSON.stringify(dataset, null, 2));
  console.log(`[predictionService] Batch predicting ${dataset.length} users...`);

  try {
    const stdout = await runPython(PREDICT_SCRIPT, [batchFile]);
    const results = JSON.parse(stdout);
    // Sort ascending by probability (riskiest users appear first)
    results.sort((a, b) => a.completionProbability - b.completionProbability);
    console.log(`[predictionService] ✅ Batch prediction done: ${results.length} users`);
    return results;
  } finally {
    try { fs.unlinkSync(batchFile); } catch {}
  }
};

/**
 * getMetrics - Read saved model metrics from metrics.json
 * @returns {Object|null}
 */
const getMetrics = () => {
  if (!fs.existsSync(METRICS_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(METRICS_FILE, "utf8"));
  } catch {
    return null;
  }
};

/**
 * isModelTrained - Check if model.pkl exists on disk
 */
const isModelTrained = () => {
  return fs.existsSync(path.join(ML_DIR, "model.pkl"));
};

module.exports = { trainModel, predictSingle, batchPredict, getMetrics, isModelTrained };
