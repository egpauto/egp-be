const express = require("express");
const { authenticate } = require("../../middleware/auth");
const requireCurrentAdmin = require("../../middleware/currentAdmin");
const {
  getAudits,
  getPending,
  cancelPending,
} = require("../../controllers/adminActions.controller");

const router = express.Router();
router.use(authenticate, requireCurrentAdmin);
router.get("/audit", getAudits);
router.get("/pending", getPending);
router.post("/:actionId/cancel", cancelPending);

module.exports = router;