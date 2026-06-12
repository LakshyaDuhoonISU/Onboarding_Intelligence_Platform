// authMiddleware.js
// Purpose: Protect API routes by verifying JWT tokens.
//
// How JWT authentication works:
//   1. User logs in → server issues a JWT token
//   2. Client stores the token (in localStorage on the frontend)
//   3. Client sends the token in every request header: "Authorization: Bearer <token>"
//   4. This middleware verifies the token on every protected request
//   5. If valid, it attaches the user's info to req.user for downstream handlers
//   6. If invalid or missing, it returns 401 Unauthorized

const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * protect
 * Express middleware that verifies the JWT and attaches req.user.
 * Add this middleware to any route that requires authentication.
 *
 * Usage in routes:
 *   router.get("/me", protect, (req, res) => { ... })
 */
const protect = async (req, res, next) => {
  // Step 1: Check if the Authorization header exists and starts with "Bearer"
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Not authorized. No token provided." });
  }

  // Step 2: Extract the token (everything after "Bearer ")
  const token = authHeader.split(" ")[1];

  try {
    // Step 3: Verify the token using our secret key
    // jwt.verify will throw an error if the token is invalid or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Step 4: Find the user from the database using the id stored in the token
    // We exclude the password field for security
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ error: "Not authorized. User not found." });
    }

    // Step 5: Attach the user to the request object
    // Now any route handler can access req.user to know who is making the request
    req.user = user;

    // Step 6: Pass control to the next middleware or route handler
    next();
  } catch (error) {
    // JWT verification failed (expired, tampered, etc.)
    return res.status(401).json({ error: "Not authorized. Invalid token." });
  }
};

module.exports = { protect };
