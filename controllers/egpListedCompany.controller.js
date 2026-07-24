const {
  updateSingleEgpListedCompanyInDB,
  getAllEgpListedCompaniesFromDB,
  deleteEgpListedCompanyFromDB,
  getSingleEgpListedCompanyFromDB,
  createEgpListedCompanyIntoDB,
  ifEgpEmailExistsInDB,
  getSingleEgpListedCompanyByEgpMailFromDB,
} = require("../services/egpListedCompany.service");

exports.createEgpListedCompany = async (req, res) => {
  try {
    const { departmentLicenses, egpEmail } = req.body;

    // Validate that LGED license is provided
    if (!departmentLicenses || !departmentLicenses.LGED || departmentLicenses.LGED.trim() === '') {
      return res.status(400).json({
        success: false,
        message: "LGED license is required in departmentLicenses"
      });
    }

    // Check if company already exists
    const existingCompany = await ifEgpEmailExistsInDB(egpEmail);
    if (existingCompany) {
      // Update the existing company (e.g. set status to active, remarks to OK, etc.)
      await updateSingleEgpListedCompanyInDB(existingCompany._id, req.body);
      return res.status(201).json({ success: true, message: "Company updated successfully" });
    }

    const result = await createEgpListedCompanyIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateEgpListedCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const result = await updateSingleEgpListedCompanyInDB(id, data);

    res.status(201).json({ success: true });
  } catch (error) {
    console.error("Update error:", error.message);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllEgpListedCompanies = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllEgpListedCompaniesFromDB(searchTerm);

    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleEgpListedCompany = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleEgpListedCompanyFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
exports.getSingleEgpListedCompanyByEgpMail = async (req, res) => {
  try {
    const { mail } = req?.query;

    const result = await getSingleEgpListedCompanyByEgpMailFromDB(mail);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteEgpListedCompany = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteEgpListedCompanyFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.ifEgpEmailExist = async (req, res) => {
  try {
    const { egpEmail } = req?.query;

    const result = await ifEgpEmailExistsInDB(egpEmail);
    res
      .status(200)
      .json({ success: true, message: "Found Egp Email", data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
