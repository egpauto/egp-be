const {
  listAdminActionAudits,
  listPendingAdminActions,
  cancelPendingAdminAction,
} = require("../services/aiAdminActions.service");

const actorFromRequest = (req) => ({
  userId: Number(req.currentAdmin.userId),
  email: req.currentAdmin.email,
  role: req.currentAdmin.role,
});

const handleError = (res, error) => {
  const status = ["forbidden"].includes(error.message) ? 403 : ["pending_action_not_found"].includes(error.message) ? 404 : 500;
  if (status === 500) console.error("[Admin Actions] request failed:", error);
  res.status(status).json({ success: false, message: error.message || "admin_action_request_failed" });
};

exports.getAudits = async (req, res) => {
  try {
    const data = await listAdminActionAudits(actorFromRequest(req), req.query);
    res.status(200).json({ success: true, data });
  } catch (error) { handleError(res, error); }
};

exports.getPending = async (req, res) => {
  try {
    const data = await listPendingAdminActions(actorFromRequest(req), req.query);
    res.status(200).json({ success: true, data });
  } catch (error) { handleError(res, error); }
};

exports.cancelPending = async (req, res) => {
  try {
    const data = await cancelPendingAdminAction(req.params.actionId, actorFromRequest(req));
    res.status(200).json({ success: true, data });
  } catch (error) { handleError(res, error); }
};