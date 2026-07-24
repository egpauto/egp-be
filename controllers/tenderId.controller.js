const { CreateTenderIdsInDB } = require("../services/tenderDataEntry.service");
const { getAllTenderIdFromDB, duplicateTenderIdsFromDB, deleteTenderIdFromDB, updateSingleTenderIdInDB } = require("../services/tenderId.service");

exports.getAllTenderId = async (req, res) => {
    try {
      const { searchTerm, method, page, limit, district } = req.query;
      const result = await getAllTenderIdFromDB(searchTerm, method, page, limit, district);
      res
        .status(200)
        .json({ success: true, data: result?.data, count: result?.count });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

exports.getDuplicateTenderId = async (req, res) => {
    try {
      const { searchTerm, method, page, limit } = req.query;
      const result = await duplicateTenderIdsFromDB();
      res
        .status(200)
        .json({ success: true, data: result?.data, count: result?.count });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

exports.CreateTenderIds = async (req, res) => {
  try {
    const dataArray = req.body;

    if (!Array.isArray(dataArray)) {
      return res.status(400).json({
        success: false,
        message: "Input must be an array of objects with tenderId",
      });
    }

    const result = await CreateTenderIdsInDB(dataArray);

    res.status(201).json({
      success: true,
      message: `${result.inserted.length} new entries inserted.`,
      insertedCount: result.inserted.length,
      skippedTenderIds: result.skipped,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Something went wrong.",
    });
  }
};

exports.updateSingleTenderId = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const result = await updateSingleTenderIdInDB(id, data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


exports.deleteTenderId = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteTenderIdFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.importJson = async (req, res) => {
  try {
    const jsonData = req.body;
    const arr = Array.isArray(jsonData)
      ? jsonData
      : jsonData.tenderIds || jsonData.data || jsonData.tenders;

    if (!arr || !Array.isArray(arr)) {
      return res.status(400).json({
        success: false,
        message: "Input must be an array of objects or an object with a 'data' key",
      });
    }

    const result = await CreateTenderIdsInDB(arr);

    // CreateTenderIdsInDB returns { inserted, skipped }
    // where inserted is an array of docs, skipped is an array of tenderId strings
    res.status(201).json({
      success: true,
      message: `Imported ${result.inserted.length} record(s). Skipped ${result.skipped.length} duplicate(s).`,
      data: {
        inserted: result.inserted.length,
        skipped: result.skipped.length,
      },
    });
  } catch (error) {
    // Check if it's the "ALready Exists" error from the service
    if (error.message === "ALready Exists") {
      return res.status(200).json({
        success: true,
        message: "No new records were imported. All records in the file already exist.",
        data: { inserted: 0, skipped: req.body.length || 0 },
      });
    }
    res.status(500).json({
      success: false,
      message: error.message || "Something went wrong during import.",
    });
  }
};
  