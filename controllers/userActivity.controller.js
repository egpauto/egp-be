const {
  logActivityBatch,
  getUserActivityStats,
} = require("../services/userActivity.service");

// POST /api/v1/user-activity
// Any authenticated user logs their own activity. userId/email come from the
// verified JWT (req.user), so identity can't be spoofed by the client.
exports.logActivities = async (req, res) => {
  try {
    const { userId, email } = req.user;
    const { events } = req.body;
    const userAgent = req.headers["user-agent"] || "";
    const result = await logActivityBatch(userId, email, events, userAgent);

    // Broadcast real-time activity to the user activity socket room
    try {
      const { getIO } = require("../socket");
      const io = getIO();
      io.to(`activity:${userId}`).emit("new-activity", { userId, events });
    } catch (socketErr) {
      console.error("[socket] Broadcast user activity failed:", socketErr.message);
    }

    res
      .status(201)
      .json({ success: true, data: result, message: "Activity logged" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET /api/v1/user-activity?userId=1001  (admin only)
exports.getUserActivity = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "userId is required" });
    }
    const result = await getUserActivityStats(userId);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
