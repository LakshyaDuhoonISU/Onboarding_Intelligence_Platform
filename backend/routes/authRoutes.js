// authRoutes.js
// Purpose: Define authentication routes.

const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/auth/register — Create a new account
router.post("/register", register);

// POST /api/auth/login — Login and receive JWT
router.post("/login", login);

// GET /api/auth/me — Get logged-in user info (protected)
router.get("/me", protect, getMe);

module.exports = router;
