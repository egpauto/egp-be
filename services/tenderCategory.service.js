const TenderCategory = require("../models/TenderCategory");


exports.createTenderCategoryInDB = async (data) => {
    const result = await TenderCategory.insertMany(data);
    return result;
};


exports.getAllTenderCategoriesFromDB = async () => {
    const result = await TenderCategory.find({})
    const totalCount = await TenderCategory.countDocuments();
    return { result, totalCount };
};

exports.getAllTenderCategoriesWithPaginationFromDB = async (searchTerm, page, limit) => {
    const parsedLimit = parseInt(limit) || 50;
    const parsedPage = parseInt(page) || 1;
    let query = {};
    if (searchTerm && searchTerm !== "undefined") {
        query = {
            $or: [
                { cat_name: { $regex: searchTerm, $options: "i" } },
                { sub_cat_name: { $regex: searchTerm, $options: "i" } },
            ],
        };
    }
    const result = await TenderCategory.find(query)
        .sort({ cat_name: 1 })
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit);
    const totalCount = await TenderCategory.countDocuments(query);
    return { result, totalCount };
};

exports.deleteTenderCategoryFromDB = async (id) => {
    const result = await TenderCategory.findByIdAndDelete(id);
    return result;
};


