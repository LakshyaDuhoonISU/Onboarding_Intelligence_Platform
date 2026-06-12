// csvParser.js
// Purpose: Utility function to parse a CSV file into an array of JavaScript objects.
// Input: File path to a CSV file
// Output: Array of row objects (one object per CSV row)

const fs = require("fs");
const csv = require("csv-parser");

/**
 * parseCSV
 * Reads a CSV file from disk and converts each row into a JavaScript object.
 * Returns a Promise that resolves with the array of row objects.
 *
 * @param {string} filePath - Absolute path to the CSV file
 * @returns {Promise<Array>} - Resolves with array of row objects
 */
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = []; // Will hold all rows as objects

    fs.createReadStream(filePath)
      .pipe(csv()) // csv-parser converts each row into an object using column headers as keys
      .on("data", (row) => {
        // Each 'row' is one line from the CSV, e.g.:
        // { userId: 'U001', event: 'signup', timestamp: '2025-01-01T10:00:00', ... }
        results.push(row);
      })
      .on("end", () => {
        // All rows have been read
        resolve(results);
      })
      .on("error", (error) => {
        // Something went wrong while reading the file
        reject(error);
      });
  });
};

module.exports = { parseCSV };
