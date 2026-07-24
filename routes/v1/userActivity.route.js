const express = require("express");
const router = express.Router();
const { authenticate, authorize } = require("../../middleware/auth");
const { validateActivityBatch } = require("../../middleware/validation");
const {
  logActivities,
  getUserActivity,
} = require("../../controllers/userActivity.controller");

// Any authenticated user logs their own activity (identity stamped from req.user)
router.route("/").post(authenticate, validateActivityBatch, logActivities);

// Admin-only: view a user's aggregated activity
router.route("/").get(authenticate, authorize("admin"), getUserActivity);

module.exports = router;
