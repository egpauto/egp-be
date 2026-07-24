const CompanyMigration = require("../models/CompanyMigration");
const EgpListedCompany = require("../models/EgpListedCompany");

// Check if migration already exists for user and egpEmail
exports.checkExistingMigration = async (userId, egpEmail, userEmail = null) => {
  const userString = String(userId);
  const userNumber = Number(userId);

  const userConditions = [
    { user: userString },
    { user: userNumber }
  ];

  // Also check for email in user field (data inconsistency)
  if (userEmail) {
    userConditions.push({ user: userEmail });
  }

  const existingMigration = await CompanyMigration.findOne({
    $and: [
      { $or: userConditions },
      { egpEmail: egpEmail }
    ]
  });

  return existingMigration;
};

exports.createCompanyMigrationIntoDB = async (data) => {
  try {
    const result = await CompanyMigration.create(data);
    return result;
  } catch (err) {
    console.log(err)
    throw new Error("Error creating company migration: " + err.message);
  }
};

exports.getAllCompanyMigrationsFromDB = async (searchTerm) => {
  const query = {};
  if (searchTerm) {
    query.egpEmail = { $regex: searchTerm, $options: "i" };
  }

  const migrations = await CompanyMigration.find(query);

  // Step 2: collect all emails
  const emails = migrations.map((m) => m.egpEmail);

  // Step 3: find all listed companies for those emails in one query
  const listedCompanies = await EgpListedCompany.find({
    egpEmail: { $in: emails },
  });

  // Step 4: map email → status and remarks for quick lookup
  const statusMap = {};
  const remarksMap = {};
  listedCompanies.forEach((c) => {
    statusMap[c.egpEmail] = c.status;
    remarksMap[c.egpEmail] = c.remarks;
  });

  // Step 5: attach status and remarks to each migration and convert Maps
  const result = migrations.map((m) => {
    const plain = m.toObject();
    // Convert Maps to plain objects
    if (m.departmentLicenses) {
      plain.departmentLicenses = Object.fromEntries(m.departmentLicenses);
    }
    if (m.experienceCertificates) {
      plain.experienceCertificates = Object.fromEntries(m.experienceCertificates);
    }
    return {
      ...plain,
      status: statusMap[m.egpEmail] || null,
      remarks: remarksMap[m.egpEmail] || null,
    };
  });

  return result;
};

exports.getUsersCompanyMigrationsFromDB = async (user, searchTerm, userEmail = null) => {
  // Convert user to both String and Number for query (handle type mismatch)
  const userString = String(user);
  const userNumber = Number(user);

  const userConditions = [
    { user: userString },
    { user: userNumber }
  ];

  // If email is provided, also search for migrations with email in user field
  if (userEmail) {
    userConditions.push({ user: userEmail });
  }

  let query = {
    $or: userConditions
  };

  // Add searchTerm filter if provided
  if (searchTerm && searchTerm !== "undefined" && searchTerm.trim() !== "") {
    // Combine user filter with searchTerm using $and to ensure both conditions
    query = {
      $and: [
        {
          $or: userConditions
        },
        {
          $or: [
            { egpEmail: { $regex: searchTerm, $options: "i" } },
            { companyName: { $regex: searchTerm, $options: "i" } },
          ],
        },
      ],
    };
  }

  // Execute query
  const migrations = await CompanyMigration.find(query);

  // Get all matching listed company data for egpEmails in the migration
  const egpEmails = migrations.map((item) => item.egpEmail);

  const listedCompanies = await EgpListedCompany.find({
    egpEmail: { $in: egpEmails },
  });

  const listedMap = {};
  listedCompanies.forEach((company) => {
    listedMap[company.egpEmail] = company;
  });

  const result = migrations.map((migration) => {
    const plain = migration.toObject();
    // Convert Maps to plain objects
    if (migration.departmentLicenses) {
      plain.departmentLicenses = Object.fromEntries(migration.departmentLicenses);
    }
    if (migration.experienceCertificates) {
      plain.experienceCertificates = Object.fromEntries(migration.experienceCertificates);
    }

    const listed = listedMap[migration.egpEmail];

    if (listed && listed.password === migration.egpLoginKey) {
      return {
        ...plain,
        status: listed.status,
        remarks: listed.remarks,
      };
    } else {
      return {
        ...plain,
        status: "waiting to migrate",
        remarks: "waiting to migrate",
      };
    }
  });

  return result;
};

exports.updateSingleCompanyMigrationInDB = async (id, data) => {
  // First, get the migration to check egpEmail for EgpListedCompany update
  const migration = await CompanyMigration.findById(id);

  if (!migration) {
    throw new Error("Company migration not found");
  }

  // Handle departmentLicenses Map field explicitly
  if (data.departmentLicenses !== undefined) {
    const licenses = data.departmentLicenses;
    migration.departmentLicenses.clear();
    if (licenses && typeof licenses === 'object' && !Array.isArray(licenses)) {
      Object.entries(licenses).forEach(([key, value]) => {
        if (value && value !== '' && value !== null && value !== undefined) {
          migration.departmentLicenses.set(key, value);
        }
      });
    }
  }

  // Handle experienceCertificates Map field explicitly
  if (data.experienceCertificates !== undefined) {
    const certs = data.experienceCertificates;
    migration.experienceCertificates.clear();
    if (certs && typeof certs === 'object' && !Array.isArray(certs)) {
      Object.entries(certs).forEach(([key, value]) => {
        if (value && value !== '' && value !== null && value !== undefined) {
          migration.experienceCertificates.set(key, value);
        }
      });
    }
  }

  // Update other fields
  Object.keys(data).forEach(key => {
    if (key !== 'departmentLicenses' && key !== 'experienceCertificates') {
      migration[key] = data[key];
    }
  });

  // Save the migration with properly handled Map field
  const updatedMigration = await migration.save();

  // Also update EgpListedCompany if it exists and password matches
  const listedCompany = await EgpListedCompany.findOne({
    egpEmail: migration.egpEmail
  });

  if (listedCompany && listedCompany.password === migration.egpLoginKey) {
    // Prepare update data for EgpListedCompany
    const listedCompanyUpdate = {};

    // Fields that exist in both collections
    const sharedFields = ['bankName', 'bankAddress', 'folderFile', 'autho', 'nid', 'trade', 'tin', 'tinReturnCertificate', 'vat'];

    // Fields unique to EgpListedCompany
    const uniqueFields = ['equipment', 'manpower'];

    // New fields synced between both collections
    const newFields = ['companyAddress', 'updateAuditReportFileName', 'ltmDistrict', 'proprietorName', 'bankDetails'];

    // Merge all updatable fields
    const allUpdatableFields = [...sharedFields, ...uniqueFields, ...newFields];

    allUpdatableFields.forEach(field => {
      if (data[field] !== undefined) {
        listedCompanyUpdate[field] = data[field];
      }
    });

    // Handle Map sync for EgpListedCompany
    let mapsUpdated = false;

    if (data.departmentLicenses !== undefined) {
      const licenses = data.departmentLicenses;
      listedCompany.departmentLicenses.clear();
      if (licenses && typeof licenses === 'object' && !Array.isArray(licenses)) {
        Object.entries(licenses).forEach(([key, value]) => {
          if (value && value !== '' && value !== null && value !== undefined) {
            listedCompany.departmentLicenses.set(key, value);
          }
        });
      }
      mapsUpdated = true;
    }

    if (data.experienceCertificates !== undefined) {
      const certs = data.experienceCertificates;
      listedCompany.experienceCertificates.clear();
      if (certs && typeof certs === 'object' && !Array.isArray(certs)) {
        Object.entries(certs).forEach(([key, value]) => {
          if (value && value !== '' && value !== null && value !== undefined) {
            listedCompany.experienceCertificates.set(key, value);
          }
        });
      }
      mapsUpdated = true;
    }

    if (mapsUpdated) {
      // Update other fields
      Object.keys(listedCompanyUpdate).forEach(key => {
        listedCompany[key] = listedCompanyUpdate[key];
      });
      // Save listedCompany
      await listedCompany.save();
    } else if (Object.keys(listedCompanyUpdate).length > 0) {
      // Update without Map change
      await EgpListedCompany.findOneAndUpdate(
        { egpEmail: migration.egpEmail },
        listedCompanyUpdate,
        { new: true }
      );
    }
  }

  return updatedMigration;
};

exports.getSingleCompanyMigrationFromDB = async (id) => {
  const migration = await CompanyMigration.findById(id);

  if (!migration) {
    return null;
  }

  // Convert to plain object for Map handling
  const plainMigration = migration.toObject();

  // Convert Maps to plain objects
  if (migration.departmentLicenses) {
    plainMigration.departmentLicenses = Object.fromEntries(migration.departmentLicenses);
  }
  if (migration.experienceCertificates) {
    plainMigration.experienceCertificates = Object.fromEntries(migration.experienceCertificates);
  }

  // Fetch corresponding EgpListedCompany for complete data
  const listedCompany = await EgpListedCompany.findOne({
    egpEmail: migration.egpEmail
  });

  // Check if password matches and merge all relevant fields
  if (listedCompany && listedCompany.password === migration.egpLoginKey) {
    // Convert listedCompany departmentLicenses Map to object
    const listedDeptLicenses = listedCompany.departmentLicenses
      ? Object.fromEntries(listedCompany.departmentLicenses)
      : {};

    // Merge all fields from EgpListedCompany
    return {
      ...plainMigration,
      status: listedCompany.status,
      remarks: listedCompany.remarks,
      bankName: listedCompany.bankName,
      bankAddress: listedCompany.bankAddress,
      folderFile: listedCompany.folderFile,
      autho: listedCompany.autho,
      nid: listedCompany.nid,
      trade: listedCompany.trade,
      tin: listedCompany.tin,
      tinReturnCertificate: listedCompany.tinReturnCertificate,
      vat: listedCompany.vat,
      equipment: listedCompany.equipment,
      manpower: listedCompany.manpower,
      // Dynamic department licenses - prioritize listedCompany data
      departmentLicenses: listedDeptLicenses,
      // New fields
      companyAddress: listedCompany.companyAddress,
      updateAuditReportFileName: listedCompany.updateAuditReportFileName,
      ltmDistrict: listedCompany.ltmDistrict,
      proprietorName: listedCompany.proprietorName,
      bankDetails: listedCompany.bankDetails,
      experienceCertificates: listedCompany.experienceCertificates
        ? Object.fromEntries(listedCompany.experienceCertificates)
        : {},
    };
  } else {
    return {
      ...plainMigration,
      status: "waiting to migrate",
      remarks: "waiting to migrate",
    };
  }
};

exports.deleteCompanyMigrationFromDB = async (id) => {
  const result = await CompanyMigration.findByIdAndDelete(id);
  return result;
};
