const { createPromoCodeIntoDB, getAllPromoCodesFromDB, getSinglePromoCodeFromDB, updatePromoCodeInDB, deletePromoCodeFromDB, getSinglePromoCodeByCodeFromDB } = require("../services/promoCode.service");




exports.createPromoCode = async (req, res) => {
  try {
    const result = await createPromoCodeIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllPromoCode = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllPromoCodesFromDB(searchTerm);
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSinglePromoCode = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSinglePromoCodeFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
exports.getSinglePromoCodeByCode = async (req, res) => {
  try {
    const { code } = req?.params;
    const result = await getSinglePromoCodeByCodeFromDB(code);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


exports.updateSinglePromoCode = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const result = await updatePromoCodeInDB(id, data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deletePromoCode= async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deletePromoCodeFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
