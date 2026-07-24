const Tender = require("../models/Tender");
const TenderIdCollection = require("../models/TenderId");

exports.getTenderIdQuery = async (searchTerm, method, district) => {
  // Fetch IDs that already exist in the Tender collection to exclude them
  const existingTenders = await Tender.find({}, { tenderId: 1, _id: 0 }).lean();
  const existingTenderIds = existingTenders.map(t => t.tenderId).filter(id => id != null);

  let baseQuery = {
    tenderId: { $nin: existingTenderIds }
  };

  const additionalFilters = [];

  // Handle searchTerm (Robust regex-based search)
  if (searchTerm && searchTerm !== "undefined" && searchTerm.trim() !== "") {
    const searchRegex = { $regex: searchTerm, $options: "i" };
    
    additionalFilters.push({
      $or: [
        // Partial search for numeric tenderId using $expr and $toString
        {
          $expr: {
            $regexMatch: {
              input: { $toString: "$tenderId" },
              regex: searchTerm,
              options: "i"
            }
          }
        },
        // Regex search for string fields
        { ProcurementType: searchRegex },
        { locationDistrict: searchRegex },
        { organization: searchRegex }
      ]
    });
  }

  // Handle procurementMethod (Direct match or regex)
  if (method && method !== "undefined" && method.trim() !== "") {
    additionalFilters.push({
      procurementMethod: { $regex: `^\\s*${method}\\s*$`, $options: "i" },
    });
  }

  // Handle district filter (regex match on locationDistrict)
  if (district && district !== "undefined" && district.trim() !== "") {
    additionalFilters.push({
      locationDistrict: { $regex: district.trim(), $options: "i" },
    });
  }

  // Combine baseQuery with all additional filters using $and
  let finalQuery = { ...baseQuery };

  if (additionalFilters.length > 0) {
    finalQuery = {
      $and: [baseQuery, ...additionalFilters],
    };
  }

  return finalQuery;
};

exports.getAllTenderIdFromDB = async (searchTerm, method, page, limit, district) => {

  const parsedLimit = parseInt(limit) || 20;
  const parsedPage = parseInt(page) || 1;

  const finalQuery = await exports.getTenderIdQuery(searchTerm, method, district);

  const result = await TenderIdCollection.find(finalQuery)
    .skip((parsedPage - 1) * parsedLimit)
    .limit(parsedLimit);
  const count = await TenderIdCollection.countDocuments(finalQuery);

  return { data: result, count };
};



exports.duplicateTenderIdsFromDB = async () => {
  try {
    // Step 2: Find duplicates in TenderIdCollection
    const duplicates = await TenderIdCollection.aggregate([
      {
        $match: {} // No exclusion, check the whole collection
      },
      {
        $group: {
          _id: "$tenderId",
          count: { $sum: 1 },
          docs: { $push: "$$ROOT" } // Store all documents with that tenderId
        }
      },
      {
        $match: {
          count: { $gt: 1 } // Keep only tenderIds appearing more than once
        }
      }
    ]);

    return { data: duplicates }; // Each item will have {_id: tenderId, count, docs[]}
  } catch (error) {
    console.error("Error finding duplicate tenderIds:", error);
    throw error;
  }
};

exports.updateSingleTenderIdInDB = async (id, data) => {
  const result = await TenderIdCollection.updateOne({ tenderId: id }, data, {
    new: true,
  });

  if (result.matchedCount === 0) {
    throw new Error(`Tender with tenderId ${id} not found`);
  }

  return result;
};


exports.deleteTenderIdFromDB = async (id) => {
  const result = await TenderIdCollection.findByIdAndDelete(id);
  return result;
};


