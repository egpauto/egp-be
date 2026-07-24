const { createBankDetailsIntoDB, getSingleBankDetailsFromDB } = require("../services/bankDetails.service");

exports.createBankDetails = async (req, res) => {
  try {
    const result = await createBankDetailsIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleBankDetails = async (req, res) => {
  try {
    const { user } = req?.query;
    const result = await getSingleBankDetailsFromDB(user);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
