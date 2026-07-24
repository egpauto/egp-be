const Notification = require("../models/Notification");

exports.createNotification = async (data) => {
  return await Notification.create(data);
};

exports.createNotifications = async (dataArray) => {
  return await Notification.insertMany(dataArray);
};

exports.getNotificationsByUser = async (userId, { page = 1, limit = 20, matchType } = {}) => {
  const filter = { user: userId };
  if (matchType) filter.matchType = matchType;

  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    Notification.find(filter)
      .populate("tender", "tenderId descriptionOfWorks organization locationDistrict department tenderCategory")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(filter),
  ]);

  return { data, total, page, limit };
};

exports.getUnreadCountByUser = async (userId) => {
  return await Notification.countDocuments({ user: userId, isRead: false });
};

exports.markAsRead = async (notificationId, userId) => {
  return await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true },
    { new: true }
  );
};

exports.markAllAsRead = async (userId) => {
  return await Notification.updateMany(
    { user: userId, isRead: false },
    { isRead: true }
  );
};

exports.deleteNotification = async (notificationId, userId) => {
  return await Notification.findOneAndDelete({ _id: notificationId, user: userId });
};
