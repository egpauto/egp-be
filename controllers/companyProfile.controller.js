const { createCompanyProfileIntoDB, getSingleCompanyProfileFromDB } = require("../services/companyProfile.service");

exports.createCompanyProfile = async (req, res) => {
  console.log(req.body)
  try {
    const result = await createCompanyProfileIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    console.log(error);
    const errorMessage =
      error?.code == 11000 ? "Duplicate TenderID" : error.message;
    res.status(400).json({ success: false, message: errorMessage });
  }
};

exports.getSingleCompanyProfile = async (req, res) => {
  try {
    const { email } = req?.query;
    const result = await getSingleCompanyProfileFromDB(email);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};