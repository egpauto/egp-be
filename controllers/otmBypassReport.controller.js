const {
  createReportInDB,
  getReportsFromDB,
  getSingleReportFromDB,
  getReportsByUserFromDB,
  updateReportStatusInDB,
  updateStatusByQuery,
  getReportsByUserCountFromDB
} = require("../services/otmBypassReport.service");
const User = require("../models/User");

/**
 * Handle POST request to create a new OTM Bypass Report
 */
exports.createReport = async (req, res) => {
  try {
    const reportData = req.body;
    
    if (!reportData.user_email || reportData.user_email.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "User email is required to create a bypass report",
      });
    }

    // Normalize email to lowercase
    reportData.user_email = reportData.user_email.toLowerCase();
    
    // Deduct 50 coins safely
    const user = await User.findOne({ email: reportData.user_email });
    if (user) {
      // Ensure wallet and coins are initialized
      if (!user.wallet) user.wallet = { balance: 100, coins: 10 };
      if (typeof user.wallet.coins !== 'number') user.wallet.coins = 10;
      if (typeof user.wallet.balance !== 'number') user.wallet.balance = 100;
      
      const cost = 50;
      if (user.wallet.coins >= cost) {
        user.wallet.coins -= cost;
      } else {
        // If coins are insufficient, deduct the remaining amount from the main wallet balance
        const remainingCost = cost - user.wallet.coins;
        user.wallet.coins = 0;
        user.wallet.balance = parseFloat((user.wallet.balance - remainingCost).toFixed(2));
      }
      await user.save();
    }

    const result = await createReportInDB(reportData);

    res.status(201).json({
      success: true,
      message: "OTM Bypass Report created successfully and 50 coins deducted",
      data: result,
    });
  } catch (error) {
    console.error("Error in createReport controller:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create OTM Bypass Report. Please check if your user account is correctly set up.",
    });
  }
};

/**
 * Handle GET request for a specific user with pagination
 */
exports.getUserReports = async (req, res) => {
  try {
    const { user: userQuery, searchTerm, status, page, limit, isAdmin } = req.query;
    
    if (!userQuery) {
      return res.status(400).json({
        success: false,
        message: "User email is required",
      });
    }

    // Normalize user email
    const user = userQuery.toLowerCase();

    const result = await getReportsByUserFromDB({
      user,
      searchTerm,
      status,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Error in getUserReports controller:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching user reports",
    });
  }
};

/**
 * Handle PATCH request to update report status
 */
exports.updateReportStatus = async (req, res) => {
  try {
    const { reportId, status } = req.body;

    if (!reportId || !status) {
      return res.status(400).json({
        success: false,
        message: "Report ID and Status are required",
      });
    }

    const result = await updateReportStatusInDB(reportId, status);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Report status updated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error in updateReportStatus controller:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while updating status",
    });
  }
};

/**
 * Handle PATCH request to update report status by invoice_no or tender_id
 */
exports.updateStatusByQuery = async (req, res) => {
  try {
    const { invoice_no, tender_id, status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    if (!invoice_no && !tender_id) {
      return res.status(400).json({
        success: false,
        message: "At least invoice_no or tender_id is required",
      });
    }

    const result = await updateStatusByQuery({ invoice_no, tender_id, status });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Report not found for the given invoice_no or tender_id",
      });
    }

    res.status(200).json({
      success: true,
      message: "Report status updated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error in updateStatusByQuery controller:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error while updating status",
    });
  }
};

/**
 * Handle GET request to fetch all OTM Bypass Reports (Admin/Global)
 */
exports.getReports = async (req, res) => {
  try {
    const { tender_id, job_no, invoice_no } = req.query;
    
    // Construct dynamic filter based on query params
    const filter = {};
    if (tender_id) filter.tender_id = tender_id;
    if (job_no) filter.job_no = job_no;
    if (invoice_no) filter.invoice_no = invoice_no;

    const result = await getReportsFromDB(filter);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error in getReports controller:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching reports",
    });
  }
};

/**
 * Handle GET request for a single report by Tender ID
 */
exports.getSingleReportByTenderId = async (req, res) => {
  try {
    const { tenderId } = req.params;
    const result = await getSingleReportFromDB({ tender_id: tenderId });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Report not found for given Tender ID",
      });
    }

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error in getSingleReport controller:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching report",
    });
  }
};
/**
 * Handle GET request for counting reports by status for a user
 */
exports.getUserReportsCount = async (req, res) => {
  try {
    const { user: userQuery, isAdmin } = req.query;
    
    if (!isAdmin && !userQuery) {
      return res.status(400).json({
        success: false,
        message: "User email is required for counting",
      });
    }

    // Normalize user email
    const user = userQuery ? userQuery.toLowerCase() : null;

    const result = await getReportsByUserCountFromDB(user, isAdmin === "true");

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error in getUserReportsCount controller:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while counting user reports",
    });
  }
};
