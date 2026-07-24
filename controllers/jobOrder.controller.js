const {
  getUserAllEgpMailFromDB,
  createJobOrderIntoDB,
  getAllJobOrdersFromDB,
  updateJobOrderStatusInDB,
  getUsersAllJobOrdersFromDB,
  getUsersAllJobOrdersCountFromDB,
  getUsersRecentJobOrdersFromDB,
  getByPassReportFromDB,
  getLtmLicenseSLFromDB,
  getSingleJobOrderFromDB,
} = require("../services/jobOrder.service");

exports.getUserAllEgpMail = async (req, res) => {
  try {
    const { user } = req?.query;
    const result = await getUserAllEgpMailFromDB(user);

    res
      .status(201)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleJobOrder = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleJobOrderFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.createJobOrder = async (req, res) => {
  try {
    const result = await createJobOrderIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllJobOrders = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllJobOrdersFromDB(searchTerm);

    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getUserAllJobOrders = async (req, res) => {
  try {
    const { searchTerm, user, page, limit, status } = req.query;
    const result = await getUsersAllJobOrdersFromDB(searchTerm, user, page, limit, status);

    res.status(200).json({
      success: true,
      data: result.data || [],
      pagination: result.pagination || {
        currentPage: 1,
        totalPages: 0,
        totalCount: 0,
        limit: parseInt(limit) || 20,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getUserRecentJobOrders = async (req, res) => {
  try {
    const { user } = req.query;
    const result = await getUsersRecentJobOrdersFromDB(user);

    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getUserAllJobOrdersCount = async (req, res) => {
  try {
    const { user } = req.query;
    const result = await getUsersAllJobOrdersCountFromDB(user);

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateJobOrderStatus = async (req, res) => {
  try {
    const data = req.body;
    const result = await updateJobOrderStatusInDB(data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getByPassReport = async (req, res) => {
  try {
    const { page, limit } = req?.query;
    const authenticatedUser = req.user?.email;

    // Authentication check
    if (!authenticatedUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login to access this resource."
      });
    }

    // All users can only view their own bypass reports
    const result = await getByPassReportFromDB(page, limit, authenticatedUser);

    // Ensure consistent response structure with fallback values
    res.status(200).json({
      success: true,
      data: result?.allJobOrders || [],
      count: result?.total || 0,
    });
  } catch (error) {
    console.error("Error in getByPassReport:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch bypass report"
    });
  }
};

exports.getLtmLicenseSL = async (req, res) => {
  try {
    const { email, field } = req.query;

    const result = await getLtmLicenseSLFromDB(email, field);

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
