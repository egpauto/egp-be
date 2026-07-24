/**
 * AIChatSession persistence + daily-usage accounting.
 */

const AIChatSession = require("../../models/AIChatSession");

const getSessions = async (userId) => {
  return AIChatSession.find({ userId: Number(userId) })
    .select("_id title updatedAt createdAt")
    .sort({ updatedAt: -1 })
    .limit(20)
    .lean();
};

const getSession = async (userId, sessionId) => {
  return AIChatSession.findOne({
    _id: sessionId,
    userId: Number(userId),
  }).lean();
};

const deleteSession = async (userId, sessionId) => {
  return AIChatSession.deleteOne({
    _id: sessionId,
    userId: Number(userId),
  });
};

const getDailyUsageCount = async (userId) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const sessions = await AIChatSession.find({
    userId: Number(userId),
    "messages.createdAt": { $gte: startOfToday },
  }).select("messages").lean();

  let dailyCount = 0;
  for (const s of sessions) {
    if (s.messages) {
      for (const m of s.messages) {
        if (m.role === "user" && m.createdAt >= startOfToday) dailyCount++;
      }
    }
  }
  return dailyCount;
};

const isDailyLimitReached = async (userId) => {
  const dailyCount = await getDailyUsageCount(userId);
  return dailyCount >= 20;
};

module.exports = {
  AIChatSession,
  getSessions,
  getSession,
  deleteSession,
  getDailyUsageCount,
  isDailyLimitReached,
};
