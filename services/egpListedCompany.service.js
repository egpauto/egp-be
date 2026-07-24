const EgpListedCompany = require("../models/EgpListedCompany");



exports.getAllEgpListedCompaniesFromDB = async (searchTerm) => {

  const query = searchTerm
    ? {
      $or: [
        { egpEmail: { $regex: searchTerm, $options: "i" } },
        { companyName: { $regex: searchTerm, $options: "i" } },
      ],
    }
    : {};
  const result = await EgpListedCompany.find(query);

  // Convert Map fields to plain objects for JSON serialization
  const plainResults = result.map(doc => {
    const plain = doc.toObject();
    if (doc.departmentLicenses) {
      plain.departmentLicenses = Object.fromEntries(doc.departmentLicenses);
    }
    if (doc.experienceCertificates) {
      plain.experienceCertificates = Object.fromEntries(doc.experienceCertificates);
    }
    return plain;
  });

  return plainResults;
};

exports.updateSingleEgpListedCompanyInDB = async (id, data) => {
  // First, get the company to check egpEmail and password for CompanyMigration sync
  const company = await EgpListedCompany.findById(id);

  if (!company) {
    throw new Error("EGP Listed Company not found");
  }

  // Handle departmentLicenses Map field explicitly
  // Mongoose findByIdAndUpdate doesn't handle Map types properly when receiving plain objects
  if (data.departmentLicenses !== undefined) {
    const licenses = data.departmentLicenses;

    // Clear existing map
    company.departmentLicenses.clear();

    // If it's a plain object, convert to Map entries
    if (licenses && typeof licenses === 'object' && !Array.isArray(licenses)) {
      const entries = Object.entries(licenses);

      entries.forEach(([key, value]) => {
        if (value && value !== '' && value !== null && value !== undefined) {
          company.departmentLicenses.set(key, value);
        }
      });
    }
  }

  // Handle experienceCertificates Map field explicitly
  if (data.experienceCertificates !== undefined) {
    const certs = data.experienceCertificates;

    // Clear existing map
    company.experienceCertificates.clear();

    // If it's a plain object, convert to Map entries
    if (certs && typeof certs === 'object' && !Array.isArray(certs)) {
      const entries = Object.entries(certs);

      entries.forEach(([key, value]) => {
        if (value && value !== '' && value !== null && value !== undefined) {
          company.experienceCertificates.set(key, value);
        }
      });
    }
  }

  // Update other fields (excluding Map fields as we handled them above)
  Object.keys(data).forEach(key => {
    if (key !== 'departmentLicenses' && key !== 'experienceCertificates') {
      company[key] = data[key];
    }
  });

  // Save the company with properly handled Map field
  const result = await company.save();

  // Also update CompanyMigration if it exists and password matches
  const CompanyMigration = require("../models/CompanyMigration");

  const migration = await CompanyMigration.findOne({
    egpEmail: company.egpEmail,
    egpLoginKey: company.password
  });

  if (migration) {
    // Prepare update data for CompanyMigration
    const migrationUpdate = {};

    // Fields that exist in both collections
    const sharedFields = [
      'bankName', 'folderFile', 'autho', 'nid', 'trade', 'tin', 'tinReturnCertificate', 'vat', 'vatReturnCertificate',
      'companyAddress', 'updateAuditReportFileName', 'ltmDistrict',  // New fields
      'proprietorName', 'bankDetails'  // Proprietor and bank details array
    ];

    sharedFields.forEach(field => {
      if (data[field] !== undefined) {
        migrationUpdate[field] = data[field];
      }
    });

    // Handle departmentLicenses Map sync
    if (data.departmentLicenses) {
      migrationUpdate.departmentLicenses = data.departmentLicenses;
    }

    // Handle experienceCertificates Map sync
    if (data.experienceCertificates) {
      migrationUpdate.experienceCertificates = data.experienceCertificates;
    }

    // Update CompanyMigration if there are fields to update
    if (Object.keys(migrationUpdate).length > 0) {
      await CompanyMigration.findOneAndUpdate(
        { egpEmail: company.egpEmail, egpLoginKey: company.password },
        migrationUpdate,
        { new: true }
      );
    }
  }

  return result;
};

exports.getSingleEgpListedCompanyFromDB = async (id) => {
  const result = await EgpListedCompany.findById(id);

  if (result) {
    // Convert Map to plain object for JSON serialization
    const plainResult = result.toObject();

    // Mongoose Map needs to be converted to plain object explicitly
    if (result.departmentLicenses) {
      plainResult.departmentLicenses = Object.fromEntries(result.departmentLicenses);
    }

    if (result.experienceCertificates) {
      plainResult.experienceCertificates = Object.fromEntries(result.experienceCertificates);
    }

    return plainResult;
  }

  return result;
};


exports.getSingleEgpListedCompanyByEgpMailFromDB = async (egpMail) => {
  const result = await EgpListedCompany.findOne({ egpEmail: egpMail })

  if (result) {
    const plainResult = result.toObject();

    if (result.departmentLicenses) {
      plainResult.departmentLicenses = Object.fromEntries(result.departmentLicenses);
    }

    if (result.experienceCertificates) {
      plainResult.experienceCertificates = Object.fromEntries(result.experienceCertificates);
    }

    return plainResult;
  }

  return result;
};

exports.createEgpListedCompanyIntoDB = async (data) => {
  const result = await EgpListedCompany.create(data);
  return result;
};

exports.deleteEgpListedCompanyFromDB = async (id) => {
  const result = await EgpListedCompany.findByIdAndDelete(id);
  return result;
};

exports.ifEgpEmailExistsInDB = async (egpEmail) => {
  const result = await EgpListedCompany.findOne({ egpEmail });
  return result;
};


