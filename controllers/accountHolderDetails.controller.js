const { createAccountHolderDetailsIntoDB, getSingleAccountHolderDetailsFromDB, getAccountHolderEgpMailFromDB, getSingleAccountHolderDetailsByIdFromDB, updateSingleAccountHolderInDB, deleteAccountHolderFromDB } = require("../services/accountHolderDetails.service");

exports.createAccountHolderDetails = async (req, res) => {
  try {
    const result = await createAccountHolderDetailsIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


exports.getSingleAccountHolderDetails = async (req, res) => {
  try {
    const { egpMail } = req?.query;
    const result = await getSingleAccountHolderDetailsFromDB(egpMail);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAccountHolderEgpMail = async (req, res) => {
  try {
    const { user } = req?.query;
    const result = await getAccountHolderEgpMailFromDB(user);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleAccountHolderDetailsById = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleAccountHolderDetailsByIdFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleAccountHolder = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const result = await updateSingleAccountHolderInDB(id, data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteAccountHolder = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteAccountHolderFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

