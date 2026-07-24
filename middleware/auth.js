const jwt = require("jsonwebtoken");

// Authentication middleware Verify JWT token
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized No token provided",
      });
    }

    const token = authHeader.split(" ")[1];

    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Unauthorized Invalid token",
      });
    }
    
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Unauthorized Token expired",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Authentication error",
    });
  }
};

// This middleware checks if the logged-in user has permission to access a route
const authorize = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized Please login first",
      });
    }

    try {
      const User = require("../models/User");
      const currentUser = await User.findOne({
        userId: Number(req.user.userId),
        email: String(req.user.email || "").toLowerCase(),
      }).select("userId email role").lean();
      if (!currentUser || !allowedRoles.includes(currentUser.role)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden current role is not allowed to access this resource",
        });
      }
      req.user.role = currentUser.role;
      next();
    } catch (error) {
      console.error("Role authorization verification failed:", error);
      return res.status(500).json({ success: false, message: "Authorization verification failed" });
    }
  };
};
// Optional Authentication middleware to decode JWT token if present
const optionalAuthenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const JWT_SECRET = process.env.JWT_SECRET;
      if (JWT_SECRET) {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = {
          userId: decoded.userId,
          email: decoded.email,
          role: decoded.role,
        };
      }
    }
    next();
  } catch (error) {
    // If token is invalid or expired, we log it but proceed without req.user
    console.warn("Optional authentication failed:", error.message);
    next();
  }
};

module.exports = { authenticate, authorize, optionalAuthenticate };
