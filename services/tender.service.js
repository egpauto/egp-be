const ArchivedTender = require("../models/ArchivedTender");
const Tender = require("../models/Tender");


exports.checkTenderIdsInDB = async (tenderIds) => {
  return await Tender.find(
    { tenderId: { $in: tenderIds } },
    { _id: 1, tenderId: 1 }
  ).lean();
};

exports.createTenderIntoDB = async (data) => {
  try {
    const procurementMethodMap = {
      "One stage Two Envelopes Tendering Method (OSTETM)": "OSTETM",
      "Open Tendering Method (OTM)": "OTM",
      "Limited Tendering Method (LTM)": "LTM",
      "Quality Cost Based Selection (QCBS)": "QCBS",
    };

    if (
      data.procurementMethod &&
      procurementMethodMap[data.procurementMethod]
    ) {
      data.procurementMethod = procurementMethodMap[data.procurementMethod];
    }

    if (data.tds) {
      const uniqueTds = [
        ...new Set(
          data.tds
            .split(",")
            .map((word) => word.trim())
            .filter(Boolean)
        ),
      ];
      data.tds = uniqueTds.join(", ");
    }

    // Category Processing Logic matching ContractInfo
    // Handle tenderCategories - support multiple input formats
    const {
      tenderCategories,
      selectedSubCategory,      // Single dropdown selection
      subCategoryValue,          // Single user input value
      subCategories,             // Multiple categories array
      ...restData
    } = data;

    // Determine the final array of categories
    let finalTenderCategories = [];

    if (Array.isArray(tenderCategories) && tenderCategories.length > 0) {
      finalTenderCategories = tenderCategories;
    } else if (Array.isArray(subCategories) && subCategories.length > 0) {
      finalTenderCategories = subCategories.map(item => ({
        subCategory: item.subCategory || item.selectedSubCategory || item.sub_cat_name || "",
        value: item.value || item.subCategoryValue || ""
      })).filter(item => item.subCategory);
    } else if (selectedSubCategory) {
      finalTenderCategories = [{
        subCategory: selectedSubCategory,
        value: subCategoryValue || ""
      }];
    } else if (tenderCategories && typeof tenderCategories === 'object') {
      Object.entries(tenderCategories).forEach(([key, value]) => {
        if (key !== 'sub_cat_name' && key !== 'value') {
          finalTenderCategories.push({
            subCategory: key,
            value: String(value)
          });
        }
      });
    }

    // Reconstruct data with the new field
    const processedData = {
      ...data, // Keep original fields including restData
      tenderCategories: finalTenderCategories
    };

    // Also update tender_subCategories string for backward compatibility if needed, 
    // but Tender Model defines it as String. ContractInfo defined it as String too.
    if (finalTenderCategories.length > 0) {
      // If logic requires syncing back to string field:
      // processedData.selectedTenderCategory = finalTenderCategories[0].subCategory; // Example
    }

    const result = await Tender.create(processedData);
    return result;
  } catch (err) {
    throw err;
  }
};

// create Multiple tender
exports.createMultipleTenderInDB = async (dataArray) => {
  try {
    const procurementMethodMap = {
      "One stage Two Envelopes Tendering Method (OSTETM)": "OSTETM",
      "Open Tendering Method (OTM)": "OTM",
      "Limited Tendering Method (LTM)": "LTM",
      "Quality Cost Based Selection (QCBS)": "QCBS",
    };
    const tenderIds = dataArray.map((item) => item.tenderId);

    // Find existing tenderIds in the DB
    const existingTenderIds = await Tender.find({
      tenderId: { $in: tenderIds },
    }).distinct("tenderId");

    // Filter out items with existing tenderIds
    const uniqueDataArray = dataArray.filter(
      (item) => !existingTenderIds.includes(item.tenderId)
    );

    // Insert only new tender entries
    if (uniqueDataArray.length > 0) {
      uniqueDataArray.forEach((item) => {
        if (
          item.procurementMethod &&
          procurementMethodMap[item.procurementMethod]
        ) {
          item.procurementMethod = procurementMethodMap[item.procurementMethod];
        }
        if (item.tds) {
          const uniqueTds = [
            ...new Set(
              item.tds
                .split(",")
                .map((word) => word.trim())
                .filter(Boolean)
            ),
          ];
          item.tds = uniqueTds.join(", ");
        }


      });

      const result = await Tender.insertMany(uniqueDataArray);
      return result;
    } else {
      throw new Error("No new tenders to insert");
    }
  } catch (error) {
    console.error("Error inserting tenders:", error);
    throw error;
  }
};

exports.getAllTendersFromDB = async (
  searchTerm,
  from,
  to,
  method,
  department,
  category,
  location,
  page,
  limit,
  dateType = "documentLastSelling"
) => {
  const parsedLimit = parseInt(limit) || 10;
  const parsedPage = parseInt(page) || 1;

  let query = {};

  // Search term filtering

  if (searchTerm && searchTerm !== "undefined") {
    const searchQueries = [
      {
        $expr: {
          $regexMatch: {
            input: { $toString: "$tenderId" },
            regex: searchTerm,
            options: "i"
          }
        }
      },
      { procuringEntityName: { $regex: searchTerm, $options: "i" } },
      { organization: { $regex: searchTerm, $options: "i" } },
      { procurementMethod: { $regex: searchTerm, $options: "i" } },
      { locationDistrict: { $regex: searchTerm, $options: "i" } },
    ];

    query = { $or: searchQueries };
  }
  // if (searchTerm && searchTerm !== "undefined") {
  //   query.$or = [
  //     { tenderId: { $regex: searchTerm, $options: "i" } },
  //     { procuringEntityName: { $regex: searchTerm, $options: "i" } },
  //     { organization: { $regex: searchTerm, $options: "i" } },
  //     { procurementMethod: { $regex: searchTerm, $options: "i" } },
  //     { locationDistrict: { $regex: searchTerm, $options: "i" } },
  //   ];
  // }

  if (from && from !== "undefined" && to && to !== "undefined") {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    toDate.setUTCHours(23, 59, 59, 999);

    // Use $expr to parse string dates in format "23-Dec-2025 13:00" (%d-%b-%Y %H:%M)
    // Filter by dynamic dateType (defaults to documentLastSelling)
    const dateRangeQuery = {
      $expr: {
        $and: [
          {
            $gte: [
              {
                $dateFromString: {
                  dateString: `$${dateType}`,
                  format: "%d-%b-%Y %H:%M",
                  onError: null, // Return null if parsing fails
                },
              },
              fromDate,
            ],
          },
          {
            $lte: [
              {
                $dateFromString: {
                  dateString: `$${dateType}`,
                  format: "%d-%b-%Y %H:%M",
                  onError: null, // Return null if parsing fails
                },
              },
              toDate,
            ],
          },
        ],
      },
    };

    // Combine with existing query conditions
    if (Object.keys(query).length > 0) {
      query = {
        $and: [query, dateRangeQuery],
      };
    } else {
      query = dateRangeQuery;
    }
  }

  if (method) {
    const methodQuery = { procurementMethod: method };

    if (Object.keys(query).length > 0) {
      query = { $and: [query, methodQuery] };
    } else {
      query = methodQuery;
    }
  }

  if (department && department !== "undefined") {
    // Filter by organization, department, ministry, and procuringEntityName fields
    // Use regex for partial matching (case-insensitive)
    const departmentQuery = {
      $or: [
        { organization: { $regex: department, $options: "i" } },
        { department: { $regex: department, $options: "i" } },
        { ministry: { $regex: department, $options: "i" } },
        { procuringEntityName: { $regex: department, $options: "i" } },
      ],
    };

    if (Object.keys(query).length > 0) {
      query = { $and: [query, departmentQuery] };
    } else {
      query = departmentQuery;
    }
  }

  if (category && category !== "undefined") {
    // Search for the category within the semicolon-separated string
    // Use $or to check both tenderCategory and selectedTenderCategory fields
    const categoryQuery = {
      $or: [
        { tenderCategory: { $regex: category, $options: "i" } },
        { selectedTenderCategory: { $regex: category, $options: "i" } },
        { tender_subCategories: { $regex: category, $options: "i" } },
      ],
    };

    if (Object.keys(query).length > 0) {
      query = { $and: [query, categoryQuery] };
    } else {
      query = categoryQuery;
    }
  }

  if (location && location !== "undefined") {
    const locations = location.split(",").map(loc => loc.trim()).filter(Boolean);
    if (locations.length > 0) {
      const locationQuery = { locationDistrict: { $in: locations } };

      if (Object.keys(query).length > 0) {
        query = { $and: [query, locationQuery] };
      } else {
        query = locationQuery;
      }
    }
  }

  const result = await Tender.find(query)
    .skip((parsedPage - 1) * parsedLimit)
    .limit(parsedLimit);
  const count = await Tender.countDocuments(query);

  return { data: result, count };
};

exports.getProcurementMethodCountsFromDB = async () => {
  const result = await Tender.aggregate([
    {
      $group: {
        _id: "$procurementMethod",
        count: { $sum: 1 },
      },
    },
  ]);
  const total = await Tender.countDocuments({});
  const counts = {
    LTM: 0,
    OTM: 0,
    OSTETM: 0,
    total,
    others: 0,
  };

  result.forEach((item) => {
    const method = item._id;
    if (method === "LTM") counts.LTM = item.count;
    else if (method === "OTM") counts.OTM = item.count;
    else if (method === "OSTETM") counts.OSTETM = item.count;
    else counts.others += item.count;
  });

  return counts;
};

exports.getAllNullCategoryTendersFromDB = async (
  searchTerm,
  method,
  page,
  limit
) => {
  const parsedLimit = parseInt(limit) || 20;
  const parsedPage = parseInt(page) || 1;
  let query = {
    $and: [
      {
        $or: [
          { tender_subCategories: null },
          { tender_subCategories: "" },
          { tender_subCategories: " " },
          { tender_subCategories: "undefined" },
          { tender_subCategories: "Undefined" },
          { tender_subCategories: "UNDEFINED" },
          { tender_subCategories: "test" },
          { tender_subCategories: "0" },
          { tender_subCategories: 0 },
          { tender_subCategories: "TEST" },
          { tender_subCategories: "Test" },
          { tender_subCategories: "none" },
          { tender_subCategories: "NA" },
          { tender_subCategories: "N/A" },
          { tender_subCategories: "n/a" },
          { tender_subCategories: "not applicable" },
          { tender_subCategories: "NOT APPLICABLE" },
        ],
      },
      {
        skip: { $ne: true },
      },
    ],
  };

  // 🔍 Add search term without replacing the main query
  if (searchTerm && searchTerm !== "undefined") {
    const searchQueries = [];

    const numericSearch = Number(searchTerm);
    if (!isNaN(numericSearch)) {
      searchQueries.push({ tenderId: numericSearch });
    }

    // Search text in other fields if you want (example: title, method, etc.)
    searchQueries.push({
      tenderName: { $regex: searchTerm, $options: "i" },
    });

    query.$and.push({ $or: searchQueries });
  }

  // 🔍 Filter by procurement method if given
  if (method) {
    query.$and.push({
      procurementMethod: { $regex: method, $options: "i" },
    });
  }
  const result = await Tender.find(query)
    .skip((parsedPage - 1) * parsedLimit)
    .limit(parsedLimit);
  const count = await Tender.countDocuments(query);
  return { data: result, count };
};

exports.getAllSkippedTendersFromDB = async (searchTerm, page, limit) => {

  try {
    const parsedLimit = parseInt(limit) || 20;
    const parsedPage = parseInt(page) || 1;
    let query = {
      skip: true,
    };


    if (searchTerm && searchTerm !== "undefined") {
      const searchQueries = [];

      const numericSearch = Number(searchTerm);
      if (!isNaN(numericSearch)) {
        searchQueries.push({ tenderId: numericSearch });
      }

      // Search text in other fields if you want (example: title, method, etc.)
      searchQueries.push({
        tenderName: { $regex: searchTerm, $options: "i" },
      });

      query.$or = searchQueries;
    }

    const result = await Tender.find(query)
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit);
    const count = await Tender.countDocuments(query);
    return { data: result, count };
  } catch (error) {
    throw error;
  }
};


exports.getSpecificMethodTendersFromDB = async (
  method,
  searchTerm,
  from,
  to,
  department,
  category,
  location,
  page,
  limit,
  dateType = "documentLastSelling"
) => {
  const parsedLimit = parseInt(limit) || 10;
  const parsedPage = parseInt(page) || 1;

  let query = {
    procurementMethod: method,
  };

  // Search term filtering
  if (searchTerm && searchTerm !== "undefined") {
    query.$or = [
      { tenderId: { $regex: searchTerm, $options: "i" } },
      { procuringEntityName: { $regex: searchTerm, $options: "i" } },
      { organization: { $regex: searchTerm, $options: "i" } },
      { procurementMethod: { $regex: searchTerm, $options: "i" } },
      { locationDistrict: { $regex: searchTerm, $options: "i" } },
    ];
  }

  // Date range filtering
  if (from && from !== "undefined" && to && to !== "undefined") {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    toDate.setUTCHours(23, 59, 59, 999);

    const dateRangeQuery = {
      $expr: {
        $and: [
          {
            $gte: [
              {
                $dateFromString: {
                  dateString: `$${dateType}`,
                  format: "%d-%b-%Y %H:%M",
                  onError: null, // Return null if parsing fails
                },
              },
              fromDate,
            ],
          },
          {
            $lte: [
              {
                $dateFromString: {
                  dateString: `$${dateType}`,
                  format: "%d-%b-%Y %H:%M",
                  onError: null, // Return null if parsing fails
                },
              },
              toDate,
            ],
          },
        ],
      },
    };

    query = { $and: [query, dateRangeQuery] };
  }

  // Department filter
  if (department && department !== "undefined") {
    // Filter by organization, department, ministry, and procuringEntityName fields
    // Use regex for partial matching (case-insensitive)
    const departmentQuery = {
      $or: [
        { organization: { $regex: department, $options: "i" } },
        { department: { $regex: department, $options: "i" } },
        { ministry: { $regex: department, $options: "i" } },
        { procuringEntityName: { $regex: department, $options: "i" } },
      ],
    };
    query = { $and: [query, departmentQuery] };
  }

  // Category filter
  if (category && category !== "undefined") {
    // Search for the category within the semicolon-separated string
    // Use $or to check both tenderCategory and selectedTenderCategory fields
    const categoryQuery = {
      $or: [
        { tenderCategory: { $regex: category, $options: "i" } },
        { selectedTenderCategory: { $regex: category, $options: "i" } },
      ],
    };
    query = { $and: [query, categoryQuery] };
  }

  // Location filter
  if (location && location !== "undefined") {
    const locations = location.split(",").map(loc => loc.trim()).filter(Boolean);
    if (locations.length > 0) {
      const locationQuery = { locationDistrict: { $in: locations } };
      query = { $and: [query, locationQuery] };
    }
  }

  const result = await Tender.find(query)
    .skip((parsedPage - 1) * parsedLimit)
    .limit(parsedLimit);

  const count = await Tender.countDocuments(query);

  return { data: result, count };
};



exports.updateSingleTenderInDB = async (id, data) => {
  // Category Processing Logic matching ContractInfo
  // Handle tenderCategories - support multiple input formats
  const {
    tenderCategories,
    selectedSubCategory,      // Single dropdown selection
    subCategoryValue,          // Single user input value
    subCategories,             // Multiple categories array
    ...restData
  } = data;

  // Determine the final array of categories
  let finalTenderCategories = null; // Default null to avoid overwriting if not provided

  if (Array.isArray(tenderCategories) && tenderCategories.length > 0) {
    finalTenderCategories = tenderCategories;
  } else if (Array.isArray(subCategories) && subCategories.length > 0) {
    finalTenderCategories = subCategories.map(item => ({
      subCategory: item.subCategory || item.selectedSubCategory || item.sub_cat_name || "",
      value: item.value || item.subCategoryValue || ""
    })).filter(item => item.subCategory);
  } else if (selectedSubCategory) {
    finalTenderCategories = [{
      subCategory: selectedSubCategory,
      value: subCategoryValue || ""
    }];
  } else if (tenderCategories && typeof tenderCategories === 'object') {
    finalTenderCategories = [];
    Object.entries(tenderCategories).forEach(([key, value]) => {
      if (key !== 'sub_cat_name' && key !== 'value') {
        finalTenderCategories.push({
          subCategory: key,
          value: String(value)
        });
      }
    });
  }

  // Reconstruct data with the new field ONLY if we have new categories
  const processedData = { ...data };
  if (finalTenderCategories !== null) {
    processedData.tenderCategories = finalTenderCategories;
  }

  const result = await Tender.findOneAndUpdate({ tenderId: id }, processedData, {
    new: true,
    runValidators: true,
  });

  if (!result) {
    throw new Error(`Tender with tenderId ${id} not found`);
  }

  return result;
};

exports.updateTenderByIdInDB = async (id, data) => {
  const result = await Tender.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!result) {
    throw new Error(`Tender with id ${id} not found`);
  }

  return result;
};

exports.getSingleTenderFromDB = async (id) => {
  const result = await Tender.findById(id);
  return result;
};
exports.getSingleTenderByTenderIdFromDB = async (id) => {
  const result = await Tender.findOne({ tenderId: id });
  return result;
};

exports.deleteTenderFromDB = async (id) => {
  const result = await Tender.findByIdAndDelete(id);
  return result;
};

// get all tender department with counts
exports.getAllDepartmentsFromDB = async () => {
  try {
    // Aggregate by organization, department, ministry, and procuringEntityName fields
    const departments = await Tender.aggregate([
      {
        $project: {
          org: {
            $ifNull: [
              "$organization",
              { $ifNull: ["$department", { $ifNull: ["$ministry", "$procuringEntityName"] }] }
            ]
          }
        }
      },
      { $match: { org: { $exists: true, $ne: null, $ne: "" } } },
      { $group: { _id: "$org", count: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", count: 1 } },
      { $sort: { count: -1, name: 1 } },
    ]);
    return departments;
  } catch (error) {
    console.log(error);
    throw new Error("Something Went Wrong");
  }
};
// get all tender category (extracts unique categories from semicolon-separated strings) with counts
exports.getAllTenderCategoryFromDB = async () => {
  try {
    const categories = await Tender.aggregate([
      {
        $project: {
          cat: {
            $ifNull: [
              "$tenderCategory",
              { $ifNull: ["$selectedTenderCategory", "$tender_subCategories"] }
            ]
          }
        }
      },
      { $match: { cat: { $exists: true, $ne: null, $ne: "" } } },
      { $project: { categories: { $split: ["$cat", ";"] } } },
      { $unwind: "$categories" },
      {
        $project: {
          name: { $trim: { input: "$categories" } },
        },
      },
      { $match: { name: { $ne: "" } } },
      { $group: { _id: "$name", count: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", count: 1 } },
      { $sort: { count: -1, name: 1 } },
    ]);

    return categories;
  } catch (error) {
    console.log(error);
    throw new Error("Something Went Wrong");
  }
};

// get all tender locations with counts
exports.getAllTenderLocationsFromDB = async () => {
  try {
    const locations = await Tender.aggregate([
      { $match: { locationDistrict: { $exists: true, $ne: null, $ne: "" } } },
      { $group: { _id: "$locationDistrict", count: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", count: 1 } },
      { $sort: { count: -1, name: 1 } },
    ]);

    return locations;
  } catch (error) {
    throw new Error("Something Went Wrong");
  }
};

// get all tender procurement natures with counts
exports.getAllProcurementNaturesFromDB = async () => {
  try {
    const natures = await Tender.aggregate([
      { $match: { procurementNature: { $exists: true, $ne: null, $ne: "" } } },
      { $group: { _id: "$procurementNature", count: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", count: 1 } },
      { $sort: { count: -1, name: 1 } },
    ]);

    return natures;
  } catch (error) {
    throw new Error("Something Went Wrong");
  }
};

// consolidated filter counts for frontend filter sidebar
exports.getTenderFilterCountsFromDB = async () => {
  try {
    const [departments, categories, locations, methodCounts, procurementNatures] = await Promise.all([
      exports.getAllDepartmentsFromDB(),
      exports.getAllTenderCategoryFromDB(),
      exports.getAllTenderLocationsFromDB(),
      exports.getProcurementMethodCountsFromDB(),
      exports.getAllProcurementNaturesFromDB(),
    ]);

    return {
      departments,
      categories,
      locations,
      methods: [
        { name: "LTM", count: methodCounts?.LTM || 0 },
        { name: "OTM", count: methodCounts?.OTM || 0 },
        { name: "OSTETM", count: methodCounts?.OSTETM || 0 },
      ],
      procurementNatures,
      total: methodCounts?.total || 0,
    };
  } catch (error) {
    throw new Error("Something Went Wrong");
  }
};
