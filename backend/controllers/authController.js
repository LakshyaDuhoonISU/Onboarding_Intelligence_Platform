// authController.js
// Purpose: Handle user registration, login, and profile retrieval.
//
// Authentication flow:
//   Register: validate input → create user (password auto-hashed) → issue JWT → return token + user
//   Login:    find user by email → compare password → issue JWT → return token + user
//   Me:       read req.user (set by authMiddleware) → return user info

const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * generateToken
 * Creates a JWT that contains the user's ID.
 * This token is sent to the client and used for all subsequent authenticated requests.
 *
 * @param {string} userId - MongoDB ObjectId of the user
 * @returns {string} - Signed JWT string
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },        // Payload — what we store in the token
    process.env.JWT_SECRET, // Secret key — must be kept private
    { expiresIn: "7d" }    // Token expires in 7 days
  );
};

/**
 * register
 * POST /api/auth/register
 * Creates a new user account.
 */
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate that all required fields are present
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    // Create the user — the pre-save hook in User.js will hash the password automatically
    const user = await User.create({ name, email, password });

    // Generate a JWT for this new user
    const token = generateToken(user._id);

    // Return the token and basic user info (never return the password)
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ error: "Failed to create account." });
  }
};

/**
 * login
 * POST /api/auth/login
 * Authenticates an existing user and returns a JWT.
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    // Find the user by email
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Use a generic message to avoid revealing whether the email exists
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Compare the provided password against the stored bcrypt hash
    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Generate a JWT token for this session
    const token = generateToken(user._id);

    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Failed to login." });
  }
};

/**
 * getMe
 * GET /api/auth/me
 * Returns the currently logged-in user's info.
 * req.user is set by the protect middleware.
 */
const getMe = async (req, res) => {
  res.status(200).json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
  });
};

module.exports = { register, login, getMe };
