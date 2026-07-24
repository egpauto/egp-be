const {
  createSORInDB,
  getAllSORFromDB,
  updateSingleSORInDB,
  deleteSORFromDB,
  getSimilarRateSORFromDB,
} = require("../services/sor.service");

exports.createSOR = async (req, res) => {
  try {
    const result = await createSORInDB(req.body);
    res.status(201).json({ success: true, message: "SOR created successfully" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllSOR = async (req, res) => {
  try {
    const { departmentShortName, itemCode, description, page, limit } =
      req.query;
    const result = await getAllSORFromDB(
      departmentShortName,
      itemCode,
      description,
      page,
      limit,
    );
    res
      .status(200)
      .json({ success: true, message: "SOR fetched successfully", ...result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllSimilarRateSOR = async (req, res) => {
  try {
    const { itemCode, descriptionOfItem } =
      req.query;
    const result = await getSimilarRateSORFromDB(
      itemCode, descriptionOfItem
    );
    res
      .status(200)
      .json({ success: true, message: "SOR fetched successfully", ...result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleSOR = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const result = await updateSingleSORInDB(id, data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteSOR = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await deleteSORFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
