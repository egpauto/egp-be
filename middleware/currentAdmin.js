const User = require("../models/User");

const requireCurrentAdmin = async (req, res, next) => {
  try {
    if (!req.user?.email || !req.user?.userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const user = await User.findOne({
      email: String(req.user.email).toLowerCase(),
      userId: Number(req.user.userId),
    }).select("userId email role").lean();
    if (!user || user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Current admin role required" });
    }
    req.currentAdmin = user;
    next();
  } catch (error) {
    console.error("[Current Admin] authorization failed:", error);
    res.status(500).json({ success: false, message: "Authorization verification failed" });
  }
};

module.exports = requireCurrentAdmin;