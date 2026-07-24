const {
  getAllTendersAndFormatForTTIInDB,
  createTenderIdForTTIInDB,
} = require("../services/ttiDataEntry.service");

exports.createTenderIdForTTI = async (req, res) => {
  try {
    const result = await createTenderIdForTTIInDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllTendersAndFormatForTTI = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const result = await getAllTendersAndFormatForTTIInDB(page, limit);
    res
      .status(201)
      .json({
        success: true,
        data: result?.formattedTenders,
        count: result?.count,
      });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
