const SOR = require("../models/SOR");

exports.createSORInDB = async (data) => {
  data.forEach((element) => {});
  try {
    const result = await SOR.create(data);
    return result;
  } catch (error) {
    throw error;
  }
};

// Get all SOR entries with optional search term
exports.getAllSORFromDB = async (
  departmentShortName,
  itemCode,
  description,
  page,
  limit,
) => {
  try {
    const parsedLimit = parseInt(limit) || 10;
    const parsedPage = parseInt(page) || 1;

    let query = {};

    if (departmentShortName) {
      query.departmentShortName = {
        $regex: departmentShortName,
        $options: "i",
      };
    }

    if (itemCode) {
      query.itemCode = {
        $regex: itemCode,
        $options: "i",
      };
    }

    if (description) {
      query.description = {
        $regex: description,
        $options: "i",
      };
    }

    const result = await SOR.find(query)
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit);

    const count = await SOR.countDocuments(query);

    return { data: result, count };
  } catch (error) {
    throw error;
  }
};
exports.getSimilarRateSORFromDB = async (itemCode, description) => {
  try {
    const stopWords = new Set([
      "and", "the", "of", "in", "from", "with", "for", "to", "a", "an",
      "is", "at", "by", "on", "as", "or", "be", "are", "was", "were",
    ]);

    const orConditions = [];

    if (itemCode) {
      orConditions.push({ itemCode: new RegExp(itemCode, "i") });
    }

    if (description) {
      const words = description
        .split(/[\s,.()\-\/]+/)
        .map((w) => w.trim())
        .filter((w) => w.length > 3 && !stopWords.has(w.toLowerCase()));

      words.forEach((word) => {
        orConditions.push({ description: new RegExp(word, "i") });
      });
    }

    if (orConditions.length === 0) {
      return { data: [], count: 0 };
    }

    const result = await SOR.find({ $or: orConditions });
    const count = await SOR.countDocuments({ $or: orConditions });

    return { data: result, count };
  } catch (error) {
    throw error;
  }
};

exports.updateSingleSORInDB = async (id, data) => {
  try {
    const result = await SOR.findByIdAndUpdate(id, data, {
      new: true,
    });
    return result;
  } catch (error) {
    throw error;
  }
};

exports.deleteSORFromDB = async (id) => {
  try {
    const result = await SOR.findByIdAndDelete(id);
    return result;
  } catch (error) {
    throw error;
  }
};
