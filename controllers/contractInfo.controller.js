const { createContractInfoIntoDB, getSingleContractInformationFromDB, getAllContractInformationFromDB, updateContractInfoIntoDB, deleteContractInfoFromDB } = require("../services/contractInfo.service");

exports.createContractInfo = async (req, res) => {

  try {
    const result = await createContractInfoIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    console.log(error);
    const errorMessage =
      error?.code == 11000 ? "Duplicate TenderID" : error.message;
    res.status(400).json({ success: false, message: errorMessage });
  }
};

exports.getAllContractInfo = async (req, res) => {
  try {
    const { searchTerm, status, companyId, locationDistrict, page, limit, egpEmail } = req?.query;
    const result = await getAllContractInformationFromDB(searchTerm, status, companyId, locationDistrict, page, limit, egpEmail);
    res
      .status(200)
      .json({
        success: true,
        data: result?.data,
        message: "successfully Get Data",
        count: result?.count,
        totalResults: result?.data?.length
      });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleContractInfo = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleContractInformationFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateContractInfo = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await updateContractInfoIntoDB(id, req.body);

    if (!result) {
      return res.status(404).json({ success: false, message: "Contract Information not found" });
    }

    res.status(200).json({ success: true, data: result, message: "Contract Information updated successfully" });
  } catch (error) {
    console.log(error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteContractInfo = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await deleteContractInfoFromDB(id);

    if (!result) {
      return res.status(404).json({ success: false, message: "Contract Information not found" });
    }

    res.status(200).json({ success: true, data: result, message: "Contract Information deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(400).json({ success: false, message: error.message });
  }
};
