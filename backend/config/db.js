// db.js
// Purpose: Connects our Node.js backend to a local MongoDB database.
// We use mongoose, which is a library that makes it easy to work with MongoDB.

const mongoose = require("mongoose");

// This function establishes the database connection.
// It is called once when the server starts.
const connectDB = async () => {
  try {
    // Connect to the local MongoDB instance.
    // The database name is "onboarding_intelligence".
    const uri = process.env.MONGO_URI || "mongodb://localhost:27017/onboarding_intelligence";
    const conn = await mongoose.connect(uri);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error and stop the server.
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit with failure code
  }
};

module.exports = connectDB;
