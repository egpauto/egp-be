const OtmBypassReport = require("../models/OtmBypassReport");

/**
 * Create a new OTM Bypass Report in the database
 * @param {Object} data - Report data
 * @returns {Promise<Object>} - Saved report
 */
exports.createReportInDB = async (data) => {
  try {
    // Auto-generate SL (Serial Number) by counting existing reports
    const count = await OtmBypassReport.countDocuments();
    const sl = count + 1;

    const newReport = new OtmBypassReport({
      ...data, user_email: (data.user_email || "").toLowerCase(),
      sl: sl,
    });

    const savedReport = await newReport.save();
    return savedReport;
  } catch (error) {
    console.error("Error in createReportInDB:", error);
    throw error;
  }
};

/**
 * Get all OTM Bypass Reports with optional filtering
 * @param {Object} filter - Query filter
 * @returns {Promise<Array>} - List of reports
 */
exports.getReportsFromDB = async (filter = {}) => {
  try {
    // Sort by sl descending to show latest first by default
    const reports = await OtmBypassReport.find(filter).sort({ sl: -1 });
    return reports;
  } catch (error) {
    console.error("Error in getReportsFromDB:", error);
    throw error;
  }
};

/**
 * Get a single report by its SL or Tender ID
 * @param {Object} query - Query object (e.g., { sl: 1 } or { tender_id: '123' })
 * @returns {Promise<Object>} - Single report
 */
exports.getSingleReportFromDB = async (query) => {
  try {
    const report = await OtmBypassReport.findOne(query);
    return report;
  } catch (error) {
    console.error("Error in getSingleReportFromDB:", error);
    throw error;
  }
};
/**
 * Update a report's status in the database
 * @param {String} reportId - ID of the report
 * @param {String} status - New status
 * @returns {Promise<Object>} - Updated report
 */
exports.updateReportStatusInDB = async (reportId, status) => {
  try {
    const updatedReport = await OtmBypassReport.findByIdAndUpdate(
      reportId,
      { status: status },
      { new: true }
    );
    return updatedReport;
  } catch (error) {
    console.error("Error in updateReportStatusInDB:", error);
    throw error;
  }
};

/**
 * Update a report's status by invoice_no or tender_id
 * @param {Object} query - { invoice_no, tender_id, status }
 * @returns {Promise<Object>} - Updated report
 */
exports.updateStatusByQuery = async ({ invoice_no, tender_id, status }) => {
  const filter = {};
  if (invoice_no) filter.invoice_no = invoice_no;
  if (tender_id) filter.tender_id = tender_id;

  if (Object.keys(filter).length === 0) {
    throw new Error("At least invoice_no or tender_id is required");
  }

  const updatedReport = await OtmBypassReport.findOneAndUpdate(
    filter,
    { status },
    { new: true }
  );

  return updatedReport;
};

/**
 * Get reports for a specific user with pagination and filtering
 * @param {Object} query - Object containing user email, search term, status, page, and limit
 * @returns {Promise<Object>} - Paginated results
 */
exports.getReportsByUserFromDB = async ({ user, searchTerm, status, page = 1, limit = 20 }) => {
  try {
    const isAdmin = (typeof arguments[0] === 'object' && arguments[0].isAdmin) || false;
    const filter = {};
    if (!isAdmin && user) {
        filter.user_email = user.toLowerCase();
    }

    if (status && status !== "all") {
      filter.status = status;
    }

    if (searchTerm) {
      filter.$or = [
        { tender_id: { $regex: searchTerm, $options: "i" } },
        { invoice_no: { $regex: searchTerm, $options: "i" } },
        { company_name: { $regex: searchTerm, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [data, totalCount] = await Promise.all([
      OtmBypassReport.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      OtmBypassReport.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      data,
      pagination: {
        currentPage: Number(page),
        totalPages,
        totalCount,
        limit: Number(limit),
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  } catch (error) {
    console.error("Error in getReportsByUserFromDB:", error);
    throw error;
  }
};
/**
 * Get count of reports for a specific user grouped by status
 * @param {String} user - User email
 * @returns {Promise<Object>} - Status counts
 */
exports.getReportsByUserCountFromDB = async (user, isAdmin = false) => {
  // For non-admins, user email is required
  if (!isAdmin && !user) {
    return {
      pending: 0,
      waiting: 0,
      processing: 0,
      fulfilled: 0,
      canceled: 0,
      total: 0,
      newReports: 0,
    };
  }

  try {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const matchStage = {};
    if (!isAdmin && user) {
      matchStage.user_email = user.toLowerCase();
    }

    const result = await OtmBypassReport.aggregate([
      { $match: matchStage },
      {
        $facet: {
          statusCounts: [
            {
              $group: {
                _id: "$status",
                count: { $sum: 1 },
              },
            },
          ],
          totalCount: [{ $count: "total" }],
          newReports: [
            {
              $match: {
                createdAt: { $gte: oneMonthAgo },
              },
            },
            { $count: "newReports" },
          ],
        },
      },
    ]);

    const counts = {
      pending: 0,
      waiting: 0,
      processing: 0,
      fulfilled: 0,
      canceled: 0,
      total: 0,
      newReports: 0,
    };

    if (result.length > 0) {
      const [data] = result;

      data.statusCounts.forEach(({ _id, count }) => {
        if (counts.hasOwnProperty(_id)) {
          counts[_id] = count;
        }
      });

      counts.total = data.totalCount[0]?.total || 0;
      counts.newReports = data.newReports[0]?.newReports || 0;
    }

    return counts;
  } catch (error) {
    console.error("Error in getReportsByUserCountFromDB:", error);
    throw error;
  }
};
