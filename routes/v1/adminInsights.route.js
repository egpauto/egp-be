const express = require("express");
const { authenticate } = require("../../middleware/auth");
const requireCurrentAdmin = require("../../middleware/currentAdmin");
const {
  getSummary,
  getAlerts,
  downloadReport,
} = require("../../controllers/adminInsights.controller");

const router = express.Router();

router.use(authenticate, requireCurrentAdmin);
router.get("/summary", getSummary);
router.get("/alerts", getAlerts);
router.get("/reports/:type", downloadReport);

module.exports = router;