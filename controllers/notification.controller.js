const User = require("../models/User");
const {
  getNotificationsByUser,
  getUnreadCountByUser,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../services/notification.service");

const resolveUserId = async (req) => {
  const user = await User.findOne({ email: req.user.email }).select("_id");
  if (!user) throw new Error("User not found");
  return user._id;
};

exports.getNotifications = async (req, res) => {
  try {
    const userId = await resolveUserId(req);
    const { page = 1, limit = 20, matchType } = req.query;
    const result = await getNotificationsByUser(userId, {
      page: Number(page),
      limit: Number(limit),
      matchType,
    });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const userId = await resolveUserId(req);
    const count = await getUnreadCountByUser(userId);
    res.status(200).json({ success: true, count });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const userId = await resolveUserId(req);
    const result = await markAsRead(req.params.id, userId);
    if (!result) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    const userId = await resolveUserId(req);
    await markAllAsRead(userId);
    res.status(200).json({ success: true, message: "All notifications marked as read" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteNotificationById = async (req, res) => {
  try {
    const userId = await resolveUserId(req);
    const result = await deleteNotification(req.params.id, userId);
    if (!result) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }
    res.status(200).json({ success: true, message: "Notification deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
