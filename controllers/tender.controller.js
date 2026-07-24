const {
  createTenderIntoDB,
  getAllTendersFromDB,
  getSingleTenderFromDB,
  updateSingleTenderInDB,
  deleteTenderFromDB,
  getAllDepartmentsFromDB,
  getAllTenderCategoryFromDB,
  getAllTenderLocationsFromDB,
  getSpecificMethodTendersFromDB,
  getSingleTenderByTenderIdFromDB,
  getAllNullCategoryTendersFromDB,
  getProcurementMethodCountsFromDB,
  getTenderFilterCountsFromDB,
  createMultipleTenderInDB,
  getAllSkippedTendersFromDB,
  updateTenderByIdInDB,
  checkTenderIdsInDB,
} = require("../services/tender.service");
const { notifyMatchingUsers } = require("../services/notificationMatch.service");

exports.checkTenderIds = async (req, res) => {
  try {
    const { tenderIds } = req.body;
    if (!Array.isArray(tenderIds)) {
      return res.status(400).json({ success: false, message: "tenderIds array is required" });
    }
    const result = await checkTenderIdsInDB(tenderIds);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.createTender = async (req, res) => {
  try {
    const result = await createTenderIntoDB(req.body);
    res.status(201).json({ success: true });
    // Send notifications asynchronously after response
    if (result) notifyMatchingUsers(result).catch((err) => { console.error("Notification error:", err); });
  } catch (error) {
    console.log(error);
    const errorMessage =
      error?.code == 11000 ? "Duplicate TenderID" : error.message;
    res.status(400).json({ success: false, message: errorMessage });
  }
};

exports.createMultipleTender = async (req, res) => {
  try {
    const result = await createMultipleTenderInDB(req.body);
    res.status(201).json({ success: true });
    // Send notifications asynchronously after response
    if (Array.isArray(result)) {
      result.forEach((tender) => notifyMatchingUsers(tender).catch(() => {}));
    }
  } catch (error) {
    const errorMessage =
      error?.code == 11000 ? "Duplicate TenderID" : error.message;
    res.status(400).json({ success: false, message: errorMessage });
  }
};

exports.getAllTender = async (req, res) => {
  try {
    const {
      searchTerm,
      from,
      to,
      method,
      department,
      category,
      location,
      page,
      limit,
      dateType,
    } = req.query;

    const result = await getAllTendersFromDB(
      searchTerm,
      from,
      to,
      method,
      department,
      category,
      location,
      page,
      limit,
      dateType
    );

    res
      .status(200)
      .json({ success: true, data: result.data, count: result?.count });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getProcurementMethodCounts = async (req, res) => {
  try {
    const result = await getProcurementMethodCountsFromDB();

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllNullCategoryTenders = async (req, res) => {
  try {
    const { searchTerm, method, page, limit } = req.query;
    const result = await getAllNullCategoryTendersFromDB(
      searchTerm,
      method,
      page,
      limit
    );
    res
      .status(200)
      .json({ success: true, data: result?.data, count: result?.count });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllSkippedTenders = async (req, res) => {
  try {
    const { searchTerm, page, limit } = req.query;
    const result = await getAllSkippedTendersFromDB(
      searchTerm,
      page,
      limit
    );

    res
      .status(200)
      .json({ success: true, data: result?.data, count: result?.count });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllSpecificMethodTenders = async (req, res) => {
  try {
    const { method } = req.params;
    const {
      searchTerm,
      from,
      to,
      department,
      category,
      location,
      page,
      limit,
      dateType,
    } = req.query;

    const result = await getSpecificMethodTendersFromDB(
      method,
      searchTerm,
      from,
      to,
      department,
      category,
      location,
      page,
      limit,
      dateType
    );

    res
      .status(200)
      .json({ success: true, data: result.data, count: result?.count });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleTender = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleTenderFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
exports.getSingleTenderByTenderId = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleTenderByTenderIdFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleTender = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const result = await updateSingleTenderInDB(id, data);
    res.status(201).json({ success: true });
    if (result) notifyMatchingUsers(result).catch((err) => { console.error("Notification error:", err); });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateTenderById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const result = await updateTenderByIdInDB(id, data);
    res.status(200).json({ success: true, data: result, message: "Tender updated successfully" });
    if (result) notifyMatchingUsers(result).catch((err) => { console.error("Notification error:", err); });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteTender = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteTenderFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllDepartment = async (req, res) => {
  try {
    const result = await getAllDepartmentsFromDB();
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
exports.getAllTenderCategory = async (req, res) => {
  try {
    const result = await getAllTenderCategoryFromDB();
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllTenderLocations = async (req, res) => {
  try {
    const result = await getAllTenderLocationsFromDB();
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getTenderFilterCounts = async (req, res) => {
  try {
    const result = await getTenderFilterCountsFromDB();
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

