const {
  createCompanyMigrationIntoDB,
  getAllCompanyMigrationsFromDB,
  updateSingleCompanyMigrationInDB,
  getSingleCompanyMigrationFromDB,
  deleteCompanyMigrationFromDB,
  getUsersCompanyMigrationsFromDB,
  checkExistingMigration,
} = require("../services/companyMigration.service");
const User = require("../models/User");

exports.createCompanyMigration = async (req, res) => {
  try {
    const { egpEmail } = req.body;

    // Validate required fields
    if (!egpEmail) {
      return res.status(400).json({
        success: false,
        message: "egpEmail is required"
      });
    }

    // Get user email from authenticated token
    const userEmail = req.user?.email;

    if (!userEmail) {
      return res.status(400).json({
        success: false,
        message: "User email not found in token"
      });
    }

    // Check if migration already exists for this user and egpEmail
    const existingMigration = await checkExistingMigration(req.user.userId, egpEmail, userEmail);

    if (existingMigration) {
      return res.status(409).json({
        success: false,
        message: `Company migration with email "${egpEmail}" already exists for this user`
      });
    }

    const data = {
      ...req.body,
      user: userEmail, // Use email instead of userId
    };
    const result = await createCompanyMigrationIntoDB(data);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAlCompanyMigrations = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllCompanyMigrationsFromDB(searchTerm);
    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
exports.getUsersCompanyMigrations = async (req, res) => {
  try {
    const { searchTerm, user: userParam } = req.query;

    let userId;

    // Determine userId: priority is query param > authenticated token
    if (userParam) {
      // Check if userParam is an email (contains @) or userId (numeric string)
      if (userParam.includes("@")) {
        // It's an email - convert to userId
        const userDoc = await User.findOne({ email: userParam }).select("userId email");
        if (!userDoc) {
          return res.status(404).json({
            success: false,
            message: `User not found with email: ${userParam}`
          });
        }
        userId = String(userDoc.userId);
      } else {
        // It's already a userId
        userId = String(userParam);
      }
    } else if (req.user && req.user.userId) {
      // Fallback to authenticated user from token
      userId = String(req.user.userId);
    } else {
      return res.status(400).json({
        success: false,
        message: "User parameter is required (email or userId)"
      });
    }

    // Pass email if it was provided, to handle data inconsistency where some records have email in user field
    const userEmail = userParam && userParam.includes("@") ? userParam : (req.user?.email || null);
    const result = await getUsersCompanyMigrationsFromDB(userId, searchTerm, userEmail);

    res
      .status(200)
      .json({ success: true, data: result, count: result?.length });
  } catch (error) {
    console.error("ERROR in getUsersCompanyMigrations:", error);
    res.status(400).json({ success: false, message: error.message });
  }
};



exports.getSingleCompanyMigration = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await getSingleCompanyMigrationFromDB(id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateCompanyMigration = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    // Protected fields that cannot be updated
    const protectedFields = ['egpEmail', 'user', 'status', 'remarks'];

    // Remove protected fields from update data
    protectedFields.forEach(field => {
      delete data[field];
    });

    // Only allow specific fields to be updated
    const allowedFields = [
      'egpLoginKey', 'companyName',  // Core fields now allowed
      'bankName', 'bankAddress', 'folderFile', 'autho', 'nid', 'trade', 'tin', 'tinReturnCertificate', 'vat', 'vatReturnCertificate',
      'other1', 'other2', 'isUpToDate',
      'equipment', 'manpower',  // Fields from EgpListedCompany
      'departmentLicenses', 'experienceCertificates',  // Dynamic department licenses & experience certificates
      'companyAddress', 'updateAuditReportFileName', 'ltmDistrict', 'proprietorName', 'bankDetails'  // New fields
    ];

    const filteredData = {};
    Object.keys(data).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredData[key] = data[key];
      }
    });

    const result = await updateSingleCompanyMigrationInDB(id, filteredData);
    res.status(200).json({
      success: true,
      message: "Company Migration updated successfully",
      data: result
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


exports.deleteCompanyMigration = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteCompanyMigrationFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};