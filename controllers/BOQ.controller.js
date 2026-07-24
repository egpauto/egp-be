const { createBOQIntoDB, getAllBOQFromDB, getBOQByTenderIdFromDB } = require("../services/boq.service");

exports.createBOQ = async (req, res) => {

    try {
        const result = await createBOQIntoDB(req.body);
        res.status(201).json({ success: true });
    } catch (error) {
        console.log(error);
        const errorMessage =
            error?.code == 11000 ? "Duplicate TenderID" : error.message;
        res.status(400).json({ success: false, message: errorMessage });
    }
};

exports.getAllBOQ = async (req, res) => {
  try {
    const { searchTerm, page, limit } = req?.query;
    const result = await getAllBOQFromDB(searchTerm, page, limit);
    res
      .status(200)
      .json({ success: true, data: result?.data, message: "successfully Get Data" , count: result?.data?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getBOQByTenderId = async (req, res) => {
 
  try {
    const { tenderId } = req?.params;
    const result = await getBOQByTenderIdFromDB(tenderId);
    res
      .status(200)
      .json({ success: true, data: result?.data, message: "successfully Get Data" , count: result?.data?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};