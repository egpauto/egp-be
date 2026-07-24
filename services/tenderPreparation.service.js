const Tender = require("../models/Tender");
const TenderPreparation = require("../models/TenderPreparation");
const ArchivedTenderPreparation = require("../models/ArchivedTenderPreparation");
const EgpListedCompany = require("../models/EgpListedCompany");
const CompanyProfile = require("../models/CompanyProfile");
const CompanyMigration = require("../models/CompanyMigration");

exports.createTenderPreparationIntoDB = async (data) => {
  try {
    if (!data.tenderId || !data.egpEmail || !data.tenderType) {
      throw new Error(
        "tenderId, egpEmail, and tenderType are required for creation",
      );
    }

    const getLastTenderPreparation = await TenderPreparation.find()
      .sort({ _id: -1 })
      .limit(1);
    const id = getLastTenderPreparation[0]?.jobOrder;

    let jobOrder;
    if (id) {
      jobOrder = parseInt(id) + 1;
    } else {
      jobOrder = 1001;
    }
    const findTender = await Tender.findOne({ tenderId: data.tenderId });
    const tenderMethod = findTender?.procurementMethod || "";
    const openingDateTime = findTender?.openingDateTime || "";
    const organization = findTender?.organization || "";
    const descriptionOfWorks = findTender?.descriptionOfWorks || "";
    const locationDistrict = findTender?.locationDistrict || "";
    const documentLastSelling = findTender?.documentLastSelling || "";
    const procurementType = findTender?.procurementType || "";
    const procurementNature = findTender?.procurementNature || "";
    const procurementMethod = findTender?.procurementMethod || "";

    // Auto-fetch company name from egpEmail if not provided
    let egpCompanyName = data.egpCompanyName || "";
    if (!egpCompanyName && data.egpEmail) {
      // Try to find company in EgpListedCompany first
      let company = await EgpListedCompany.findOne({ egpEmail: data.egpEmail });

      // If not found, try CompanyProfile
      if (!company) {
        company = await CompanyProfile.findOne({ egpEmail: data.egpEmail });
      }

      // If still not found, try CompanyMigration
      if (!company) {
        company = await CompanyMigration.findOne({ egpEmail: data.egpEmail });
      }

      // Set company name if found
      if (company && company.companyName) {
        egpCompanyName = company.companyName;
      }
    }

    const updatePayload = {
      ...data,
      egpCompanyName,
      tenderMethod,
      openingDateTime,
      procurementMethod,
      procurementNature,
      procurementType,
      descriptionOfWorks,
      locationDistrict,
      documentLastSelling,
      organization,
    };

    // Upsert: update existing doc (same tenderId + tableName + egpEmail) or create new
    const existing = await TenderPreparation.findOne({
      tenderId: data.tenderId,
      tableName: data.tableName,
      egpEmail: data.egpEmail,
    });

    if (existing) {
      const result = await TenderPreparation.findByIdAndUpdate(
        existing._id,
        { $set: { ...updatePayload, jobOrder: existing.jobOrder } },
        { new: true, runValidators: true },
      );
      return result;
    }

    const result = await TenderPreparation.create({
      ...updatePayload,
      jobOrder,
    });
    return result;
  } catch (error) {
    console.log(error);
    throw new Error("Error creating Tender Preparation: " + error.message);
  }
};

exports.getTenderIdTenderPreparationFromDB = async (tenderId) => {
  try {
    const query = { tenderId: Number(tenderId) };
    const result = await TenderPreparation.find(query);
    const count = await TenderPreparation.countDocuments(query);

    return { data: result, count };
  } catch (error) {
    console.log(error);
    throw new Error("Error fetching Tender Preparations: " + error.message);
  }
};

exports.getAllTenderPreparationFromDB = async (
  searchTerm,
  page,
  limit,
  userMail,
) => {
  try {
    const parsedLimit = parseInt(limit) || 20;
    const parsedPage = parseInt(page) || 1;
    let query = {};

    if (userMail) {
      query.userMail = userMail;
    }

    if (searchTerm && searchTerm !== "undefined") {
      const tenderIdNum = Number(searchTerm);
      if (!isNaN(tenderIdNum)) {
        query.tenderId = tenderIdNum;
      }
    }
    const result = await TenderPreparation.find(query)
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit);
    const count = await TenderPreparation.countDocuments(query);
    return { data: result, count };
  } catch (error) {
    console.log(error);
    throw new Error("Error fetching Tender Preparations: " + error.message);
  }
};

exports.getSingleTenderPreparationFromDB = async (id) => {
  try {
    const mongoose = require("mongoose");
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { jobOrder: Number(id) };

    const result = await TenderPreparation.findOne(query);
    return result;
  } catch (error) {
    console.log(error);
    throw new Error("Error fetching Tender Preparation: " + error.message);
  }
};

exports.updateTenderPreparationIntoDB = async (id, data) => {
  try {
    const mongoose = require("mongoose");
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { jobOrder: Number(id) };

    // Ensure we don't accidentally update the ID fields if they are in data
    const { _id, jobOrder, ...updateData } = data;

    const result = await TenderPreparation.findOneAndUpdate(
      query,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    // Auto-archive if status is completed
    if (result && updateData.status === "archived") {
      // Create archived copy
      await ArchivedTenderPreparation.create({
        ...result.toObject(),
        originalId: result._id,
        archivedAt: new Date(),
      });

      // Delete from main collection
      await TenderPreparation.deleteOne({ _id: result._id });

      console.log(
        `✅ Tender Preparation ${result.jobOrder} archived successfully`,
      );
    }

    return result;
  } catch (error) {
    console.log(error);
    throw new Error("Error updating Tender Preparation: " + error.message);
  }
};

exports.deleteTenderPreparationFromDB = async (id) => {
  try {
    const result = await TenderPreparation.findByIdAndDelete(id);
    return result;
  } catch (error) {
    throw new Error("Error deleting Tender Preparation: " + error.message);
  }
};

exports.clearBOQItemsFromDB = async (id) => {
  try {
    const result = await TenderPreparation.findByIdAndUpdate(
      id,
      { $set: { items: [] } },
      { new: true },
    );
    return result;
  } catch (error) {
    throw new Error("Error clearing BOQ items: " + error.message);
  }
};
