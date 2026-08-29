// ==========================================
// FixMyRoad - Admin Authentication Middleware
// File: backend/middleware/auth.js
// ==========================================

// Import the initialized Firebase Auth instance from config
const { auth } = require('../config/firebase');

/**
 * Middleware to protect admin routes by verifying Firebase ID tokens.
 * Expected Header: Authorization: Bearer <TOKEN>
 */
const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Check if the Authorization header is present and starts with 'Bearer '
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Access denied. Authorization header must be in the format: Bearer <TOKEN>'
      });
    }

    // 2. Extract the raw token string
    const token = authHeader.split('Bearer ')[1].trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Token is missing.'
      });
    }

    // 3. Verify the Firebase ID token
    const decodedToken = await auth.verifyIdToken(token);

    // 4. Attach the decoded user data to the request object for use in controllers
    req.user = decodedToken;

    // 5. Proceed to the next middleware or route handler
    next();
  } catch (error) {
    console.error('Firebase Auth Verification Error:', error.message);

    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or expired token.',
      error: error.message
    });
  }
};

module.exports = {
  authenticateAdmin
};