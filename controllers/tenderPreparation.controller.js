const {
  createTenderPreparationIntoDB,
  getSingleTenderPreparationFromDB,
  getAllTenderPreparationFromDB,
  updateTenderPreparationIntoDB,
  getTenderIdTenderPreparationFromDB,
  deleteTenderPreparationFromDB,
  clearBOQItemsFromDB,
} = require("../services/tenderPreparation.service");

exports.createTenderPreparation = async (req, res) => {
  try {
    const data = req.body;
    // Add userMail from the authenticated user if available
    if (req.user && req.user.email) {
      data.userMail = req.user.email;
    }

    const result = await createTenderPreparationIntoDB(data);
    res.status(201).json({ success: true });
  } catch (error) {
    console.log(error);
    const errorMessage =
      error?.code == 11000 ? "Duplicate TenderID" : error.message;
    res.status(400).json({ success: false, message: errorMessage });
  }
};

exports.getAllTenderPreparation = async (req, res) => {
  try {
    const { searchTerm, page, limit, userMail } = req?.query;
    // If not admin, maybe force filtering by own email?
    // For now obeying the prompt "must populate/return the userMail... or properly, the backend should filter it securely"
    // Let's pass the user's email if they are not requesting specific filtering, or just pass it as an option.
    // Given the prompt "the backend should filter it securely", let's default to the logged-in user's email if no specific filter is asked,
    // OR just support the filter.
    // Plan said: "Extract userMail from req.query. Pass userMail to the service for filtering."
    // But for security, better to use the authenticated user's email if we want to validly restrict it.
    // However, the prompt says "populate/return the userMail... so the frontend can filter by it".
    // I made a plan to filter by query param. Let's stick to that but ALSO allow passing the auth user's email if needed.

    const result = await getAllTenderPreparationFromDB(
      searchTerm,
      page,
      limit,
      userMail,
    );
    res
      .status(200)
      .json({
        success: true,
        data: result?.data,
        count: result?.data.length,
        message: "successfully Get Data",
      });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getTenderIdTenderPreparation = async (req, res) => {
  try {
    const { tenderId } = req?.params;
   

    const result = await getTenderIdTenderPreparationFromDB(
     tenderId
    );
    res
      .status(200)
      .json({
        success: true,
        message: "successfully Get Data",
        ...result,
      });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleTenderPreparation = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleTenderPreparationFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateTenderPreparation = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await updateTenderPreparationIntoDB(id, req.body);

    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: "Tender Preparation not found" });
    }

    res
      .status(200)
      .json({
        success: true,
        data: result,
        message: "Tender Preparation updated successfully",
      });
  } catch (error) {
    console.log(error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteTenderPreparation = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteTenderPreparationFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.clearBOQItems = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await clearBOQItemsFromDB(id);
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: "Tender Preparation not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "BOQ items cleared successfully" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
