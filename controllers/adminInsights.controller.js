const {
  getManagementSummary,
  getOperationalAlerts,
  generateAdminReport,
  REPORT_TYPES,
} = require("../services/adminInsights.service");

const handleError = (res, error) => {
  const clientErrors = new Set([
    "invalid_from_date",
    "invalid_to_date",
    "invalid_date_range",
    "unsupported_report_type",
    "unsupported_report_format",
  ]);
  const status = clientErrors.has(error.message) ? 400 : 500;
  if (status === 500) console.error("[Admin Insights] request failed:", error);
  return res.status(status).json({ success: false, message: error.message || "admin_insights_failed" });
};

exports.getSummary = async (req, res) => {
  try {
    const data = await getManagementSummary({ from: req.query.from, to: req.query.to });
    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
};

exports.getAlerts = async (req, res) => {
  try {
    const data = await getOperationalAlerts({ staleHours: req.query.staleHours, limit: req.query.limit });
    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
};

exports.downloadReport = async (req, res) => {
  try {
    const type = String(req.params.type || "");
    if (!REPORT_TYPES.has(type)) throw new Error("unsupported_report_type");
    const report = await generateAdminReport(type, {
      format: String(req.query.format || "csv").toLowerCase(),
      limit: req.query.limit,
      from: req.query.from,
      to: req.query.to,
    });
    res.setHeader("Content-Type", report.contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${report.filename}"`);
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Report-Row-Count", String(report.rowCount));
    res.status(200).send(report.body);
  } catch (error) {
    handleError(res, error);
  }
};