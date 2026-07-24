const BOQ = require("../models/BOQ"); // adjust path
const TenderPreparation = require("../models/TenderPreparation");

exports.createBOQIntoDB = async (dataArray) => {
  try {
    if (!Array.isArray(dataArray)) {
      throw new Error("Data must be an array of objects");
    }
    const results = await BOQ.create(dataArray);
    return results;
  } catch (error) {
    console.error(error);
    throw new Error("Error creating BOQ: " + error.message);
  }
};

exports.getAllBOQFromDB = async (searchTerm, page, limit) => {
  try {
    const parsedLimit = parseInt(limit) || 20;
    const parsedPage = parseInt(page) || 1;
    let query = {};
    if (searchTerm && searchTerm !== "undefined") {
      const tenderIdNum = Number(searchTerm);
      if (!isNaN(tenderIdNum)) {
        query = {
          $and: [{ tenderId: tenderIdNum }],
        };
      }
    }
    const result = await BOQ.find(query)
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit);
    const count = await BOQ(query);
    return { data: result, count };
  } catch (error) {
    console.log(error);
    throw new Error("Error fetching BOQ: " + error.message);
  }
};

exports.getBOQByTenderIdFromDB = async (tenderId) => {
  try {
    // Step 1: Fetch all BOQ for this tenderId
    const boqDocs = await BOQ.find({ tenderId });

    if (!boqDocs || boqDocs.length === 0) {
      return { data: [] };
    }

    // Step 2: Fetch existing tableNames from TenderPreparation (only those with at least one item)
    const tenderPreps = await TenderPreparation.find(
      { tenderId },
      { tableName: 1, items: 1 },
    );

    const existingTableNames = new Set(
      tenderPreps
        .filter((tp) => tp.items && tp.items.length > 0)
        .map((tp) => tp.tableName?.trim())
        .filter((name) => name && name !== ""),
    );

    // Step 3: First Filter - Remove BOQ that already exist in TenderPreparation
    let filteredBOQ = boqDocs.filter((boq) => {
      const boqTableName = boq.tableName?.trim();
      return !boqTableName || !existingTableNames.has(boqTableName);
    });

    // Step 4: Second Filter - Remove duplicates inside filteredBOQ (same tenderId + tableName)
    // Keep only the first occurrence of each tableName
    const seenTableNames = new Set();
    const finalFilteredBOQ = [];

    for (const boq of filteredBOQ) {
      const tableName = boq.tableName?.trim();

      if (tableName && !seenTableNames.has(tableName)) {
        seenTableNames.add(tableName);
        finalFilteredBOQ.push(boq);
      } else if (!tableName) {
        // If tableName is missing, keep it (or you can decide to skip)
        finalFilteredBOQ.push(boq);
      }
    }

    return { data: finalFilteredBOQ };
  } catch (error) {
    console.error("Error in getBOQByTenderIdFromDB:", error);
    throw new Error("Error fetching BOQ: " + error.message);
  }
};
