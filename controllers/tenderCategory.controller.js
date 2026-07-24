const { createTenderCategoryInDB, getAllTenderCategoriesFromDB, deleteTenderCategoryFromDB, getAllTenderCategoriesWithPaginationFromDB } = require("../services/tenderCategory.service");


exports.createTenderCategory = async (req, res) => {
  try {
    const result = await createTenderCategoryInDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllTenderCategory = async (req, res) => {
  try {

    const result = await getAllTenderCategoriesFromDB();
    res
      .status(200)
      .json({ success: true, data: result?.result, count: result?.totalCount });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
exports.getAllTenderCategoriesWithPagination = async (req, res) => {
  const { searchTerm, page, limit } = req.query;
  try {

    const result = await getAllTenderCategoriesWithPaginationFromDB(searchTerm, page, limit);
    res
      .status(200)
      .json({ success: true, data: result?.result, count: result?.totalCount });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


exports.deleteTenderCategory = async (req, res) => {

  try {
    const { id } = req?.params;
    const result = await deleteTenderCategoryFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


