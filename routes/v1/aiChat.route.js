const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const { authenticate } = require("../../middleware/auth");
const {
  sendMessage,
  listSessions,
  getOneSession,
  removeSession,
  getUsageLimit,
  sendGuestMessage,
} = require("../../controllers/aiChat.controller");

// Per-user rate limiter: max 15 AI messages per minute
// (cost control + abuse prevention)
const aiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  skip: (req) => req.user?.role === "admin",
  keyGenerator: (req) => `ai-chat:${req.user?.userId || req.ip}`,
  message: {
    success: false,
    message: "Too many messages. Please wait a moment before sending another.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Guest IP rate limiter: max 2 messages per hour to prevent spam/abuse
const guestRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 2,
  keyGenerator: (req) => `ai-chat-guest:${req.ip}`,
  message: {
    success: false,
    message: "গেস্ট চ্যাটের লিমিট শেষ। আরও চ্যাট করতে দয়া করে লগইন বা রেজিস্ট্রেশন করুন।",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST /api/v1/ai-chat — Send message, get streaming SSE response
router.post("/", authenticate, aiRateLimit, sendMessage);

// POST /api/v1/ai-chat/guest — Send public guest trial message (1 message trial)
router.post("/guest", guestRateLimit, sendGuestMessage);

// GET /api/v1/ai-chat/usage — Get dynamic message limit stats
router.get("/usage", authenticate, getUsageLimit);

// GET /api/v1/ai-chat/sessions — List all sessions for logged-in user
router.get("/sessions", authenticate, listSessions);

// GET /api/v1/ai-chat/sessions/:id — Get a single session with messages
router.get("/sessions/:id", authenticate, getOneSession);

// DELETE /api/v1/ai-chat/sessions/:id — Delete a session
router.delete("/sessions/:id", authenticate, removeSession);

module.exports = router;
