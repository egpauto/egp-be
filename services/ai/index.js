/**
 * Public entry point for the AI subsystem.
 *
 * Import from here in new code:
 *   const { chat, chatGuest } = require("./services/ai");
 */

const { chat, chatGuest, moderateInput } = require("./orchestrator.service");
const {
  getSessions,
  getSession,
  deleteSession,
  getDailyUsageCount,
  isDailyLimitReached,
} = require("./session.service");

module.exports = {
  chat,
  chatGuest,
  moderateInput,
  getSessions,
  getSession,
  deleteSession,
  getDailyUsageCount,
  isDailyLimitReached,
};
