const {
  createTenderIdInDB,
  getAllTendersAndFormatInDB,
  deleteTenderDataEntryFromDB,
} = require("../services/tenderDataEntry.service");

exports.createTenderId = async (req, res) => {
  try {
    const result = await createTenderIdInDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllTendersAndFormat = async (req, res) => {
  try {
    const {page, limit} = req.query
    const result = await getAllTendersAndFormatInDB(page, limit);
    res
      .status(201)
      .json({ success: true, data: result?.formattedTenders, count: result?.count });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteTenderDataEntry = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteTenderDataEntryFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
