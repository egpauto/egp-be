const ContractInformation = require("../models/ContractInfoSchema");

// exports.createContractInfoIntoDB = async (data) => {
//     try {
//         let uniqueId = data?.companyId ? `${data?.tenderId}_${data?.companyId}` : "";
//         const result = await ContractInformation.create({ ...data, uniqueId });
//         return result;
//     } catch (error) {
//         console.log(error)
//         throw new Error('Error creating Tender Preparation: ' + error.message);
//     }
// };

exports.createContractInfoIntoDB = async (dataArray) => {
  try {
    // Ensure input is an array
    if (!Array.isArray(dataArray)) {
      throw new Error("Data must be an array of objects");
    }

    const results = [];

    for (const data of dataArray) {
      // Generate uniqueId for each object
      const uniqueId = data?.companyId ? `${data?.tenderId}_${data?.companyId}` : "";

      // Calculate or use provided Works in Hand
      let WorksInHand = data?.WorksInHand !== undefined && data?.WorksInHand !== "" ? Number(data.WorksInHand) : undefined;
      if (WorksInHand === undefined) {
        const revisedContractValue = Number(data?.revisedContractValue) || Number(data?.contractValue) || 0;
        const paymentAmount = Number(data?.paymentAmount) || 0;
        WorksInHand = revisedContractValue - paymentAmount;
      }

      // Handle tenderCategories - support multiple input formats for backward compatibility
      const {
        tenderCategories,
        selectedSubCategory,      // Single dropdown selection (sub_cat_name) - backward compatibility
        subCategoryValue,          // Single user input value - backward compatibility
        subCategories,             // Multiple categories array: [{ subCategory: "...", value: "..." }, ...]
        ...restData
      } = data;

      // Determine the final array of categories
      let finalTenderCategories = [];

      if (Array.isArray(tenderCategories) && tenderCategories.length > 0) {
        // Option 1: Direct tenderCategories array
        finalTenderCategories = tenderCategories;
      } else if (Array.isArray(subCategories) && subCategories.length > 0) {
        // Option 2: subCategories array (aliased)
        // Ensure structure matches { subCategory, value }
        finalTenderCategories = subCategories.map(item => ({
          subCategory: item.subCategory || item.selectedSubCategory || item.sub_cat_name || "",
          value: item.value || item.subCategoryValue || ""
        })).filter(item => item.subCategory); // Filter out empty categories
      } else if (selectedSubCategory) {
        // Option 3: Single category (backward compatibility)
        finalTenderCategories = [{
          subCategory: selectedSubCategory,
          value: subCategoryValue || ""
        }];
      } else if (tenderCategories && typeof tenderCategories === 'object') {
        // Option 4: Old Map/Object format conversion
        // Convert object { "Road": "500", "Bridge": "200" } to array
        Object.entries(tenderCategories).forEach(([key, value]) => {
          // Skip if key is sub_cat_name or value (unless it's a real category)
          if (key !== 'sub_cat_name' && key !== 'value') {
            // Check if it matches old map pattern like category_0_...
            // Simplest approach: treat key as subCategory and value as value
            finalTenderCategories.push({
              subCategory: key,
              value: String(value)
            });
          }
        });
      }

      // Create contract info document
      const contractData = {
        ...restData,
        uniqueId,
        WorksInHand,
        tenderCategories: finalTenderCategories
      };

      // Set sub_cat_name for backward compatibility
      if (finalTenderCategories.length > 0) {
        contractData.sub_cat_name = finalTenderCategories[0].subCategory;
      } else if (selectedSubCategory) {
        contractData.sub_cat_name = selectedSubCategory;
      }

      // Create the document
      const created = await ContractInformation.create(contractData);
      results.push(created);
    }

    return results;
  } catch (error) {
    console.error(error);
    throw new Error("Error creating Contract Information: " + error.message);
  }
};


exports.getAllContractInformationFromDB = async (searchTerm, status, companyId, locationDistrict, page, limit, egpEmail) => {
  try {
    const parsedLimit = parseInt(limit) || 20;
    const parsedPage = parseInt(page) || 1;
    let query = {};

    // Priority 1: egpEmail lookup (if provided)
    if (egpEmail && egpEmail !== "undefined") {
      const EgpListedCompany = require("../models/EgpListedCompany");
      const company = await EgpListedCompany.findOne({ egpEmail: egpEmail }).lean();

      if (company && company.companyUniqueEGP_ID) {
        query.companyId = company.companyUniqueEGP_ID;
      } else {
        return { data: [], count: 0 };
      }
    }
    // Priority 2: Direct companyId filtering
    else if (companyId && companyId !== "undefined") {
      query.companyId = companyId;
    }

    // Search term filtering (multi-field search)
    if (searchTerm && searchTerm !== "undefined") {
      const searchQueries = [];

      // Check if searchTerm is a number (for tenderId)
      const numericSearch = Number(searchTerm);
      if (!isNaN(numericSearch)) {
        searchQueries.push({ tenderId: numericSearch });
      }

      // Search in text fields (case-insensitive)
      searchQueries.push(
        { Name_Of_Contractor: { $regex: searchTerm, $options: "i" } },
        { organization: { $regex: searchTerm, $options: "i" } },
        { procuringEntityName: { $regex: searchTerm, $options: "i" } },
        { companyId: { $regex: searchTerm, $options: "i" } },
        { descriptionOfWorks: { $regex: searchTerm, $options: "i" } }
      );

      const searchQuery = { $or: searchQueries };

      if (Object.keys(query).length > 0) {
        query = { $and: [query, searchQuery] };
      } else {
        query = searchQuery;
      }
    }

    // Status filtering (ongoing / completed)
    if (status && status !== "undefined") {
      const statusQuery = { Status_Complite_ongoing: status };

      if (Object.keys(query).length > 0) {
        query = { $and: [query, statusQuery] };
      } else {
        query = statusQuery;
      }
    }

    // Location District filtering
    if (locationDistrict && locationDistrict !== "undefined") {
      const locationQuery = { locationDistrict: locationDistrict };

      if (Object.keys(query).length > 0) {
        query = { $and: [query, locationQuery] };
      } else {
        query = locationQuery;
      }
    }

    // Performance optimization: Run find() and countDocuments() in parallel
    const [result, count] = await Promise.all([
      ContractInformation.find(query)
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit)
        .lean(),
      ContractInformation.countDocuments(query)
    ]);

    // Format response - ensure tenderCategories compatibility
    const plainResults = result.map(doc => {
      const plain = { ...doc };

      // Ensure subCategories alias is available for frontend compatibility
      if (Array.isArray(plain.tenderCategories)) {
        plain.subCategories = plain.tenderCategories;
      } else {
        plain.subCategories = [];
        plain.tenderCategories = [];
      }

      return plain;
    });

    return { data: plainResults, count };
  } catch (error) {
    console.log(error);
    throw new Error('Error fetching Contract Information: ' + error.message);
  }
};

exports.getSingleContractInformationFromDB = async (id) => {
  try {
    const mongoose = require("mongoose");
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { uniqueId: id };

    // Performance: Use .lean() for faster query (returns plain JS object)
    const result = await ContractInformation.findOne(query).lean();

    if (result) {
      const plain = { ...result };

      // tenderCategories is already an array in new schema
      if (Array.isArray(plain.tenderCategories)) {
        plain.subCategories = plain.tenderCategories;
      } else {
        plain.subCategories = [];
        plain.tenderCategories = [];
      }

      return plain;
    }

    return result;
  } catch (error) {
    console.log(error)
    throw new Error('Error fetching Contract Information: ' + error.message);
  }
};

exports.updateContractInfoIntoDB = async (id, data) => {
  try {
    const mongoose = require("mongoose");
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { uniqueId: id };

    // Get the document first
    const contract = await ContractInformation.findOne(query);

    if (!contract) {
      throw new Error('Contract Information not found');
    }

    // Handle tenderCategories - similar logic to create
    const {
      tenderCategories,
      selectedSubCategory,      // Single dropdown selection (backward compatibility)
      subCategoryValue,         // Single user input value (backward compatibility)
      subCategories,            // Multiple categories array: [{ subCategory: "...", value: "..." }, ...]
      ...updateData
    } = data;

    // Determine the final array of categories if any update is provided
    let finalTenderCategories = null;

    if (Array.isArray(tenderCategories)) {
      // Option 1: Direct tenderCategories array replacement
      finalTenderCategories = tenderCategories;
    } else if (Array.isArray(subCategories)) {
      // Option 2: subCategories array replacement
      finalTenderCategories = subCategories.map(item => ({
        subCategory: item.subCategory || item.selectedSubCategory || item.sub_cat_name || "",
        value: item.value || item.subCategoryValue || ""
      })).filter(item => item.subCategory);
    } else if (selectedSubCategory !== undefined || subCategoryValue !== undefined) {
      // Option 3: Single field update (backward compatibility)
      // This is tricky for an array, but we can treat it as replacing the list with this single item,
      // OR if we wanted to be smarter we could append, but replacement is safer for consistency with other methods.
      // Given the user asked for "replace directly", let's assume replacement.
      if (selectedSubCategory) {
        finalTenderCategories = [{
          subCategory: selectedSubCategory,
          value: subCategoryValue || ""
        }];
      }
    }

    // Update tenderCategories if we have a new list
    if (finalTenderCategories !== null) {
      contract.tenderCategories = finalTenderCategories;

      // Also update sub_cat_name for backward compatibility
      if (finalTenderCategories.length > 0) {
        contract.sub_cat_name = finalTenderCategories[0].subCategory;
        updateData.sub_cat_name = finalTenderCategories[0].subCategory;
      }
    }

    // If revisedContractValue, contractValue, paymentAmount, or WorksInHand is being updated, recalculate/update WorksInHand
    if (data.WorksInHand !== undefined && data.WorksInHand !== "") {
      contract.WorksInHand = Number(data.WorksInHand);
    } else if (data.revisedContractValue !== undefined || data.paymentAmount !== undefined || data.contractValue !== undefined) {
      const revisedContractValue = data.revisedContractValue !== undefined ? Number(data.revisedContractValue) : (data.contractValue !== undefined ? Number(data.contractValue) : (Number(contract.revisedContractValue) || Number(contract.contractValue) || 0));
      const paymentAmount = data.paymentAmount !== undefined ? Number(data.paymentAmount) : (Number(contract.paymentAmount) || 0);
      contract.WorksInHand = revisedContractValue - paymentAmount;
    }

    // Update other fields
    Object.keys(updateData).forEach(key => {
      if (key !== 'tenderCategories' && key !== 'selectedSubCategory' && key !== 'subCategoryValue' && key !== 'subCategories' && key !== 'revisedContractValue' && key !== 'paymentAmount' && key !== 'contractValue' && key !== 'WorksInHand') {
        contract[key] = updateData[key];
      }
    });

    // Save the contract
    const result = await contract.save();

    // Format response
    const plainResult = result.toObject();

    // Ensure aliases are present
    if (Array.isArray(plainResult.tenderCategories)) {
      plainResult.subCategories = plainResult.tenderCategories;
    }

    return plainResult;
  } catch (error) {
    console.log(error);
    throw new Error('Error updating Contract Information: ' + error.message);
  }
};

exports.deleteContractInfoFromDB = async (id) => {
  try {
    const mongoose = require("mongoose");
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { uniqueId: id };

    const result = await ContractInformation.findOneAndDelete(query);

    if (!result) {
      throw new Error('Contract Information not found');
    }

    return result;
  } catch (error) {
    console.log(error);
    throw new Error('Error deleting Contract Information: ' + error.message);
  }
};
