const {
  createBlogCategoryIntoDB,
  getAllBlogCategoryFromDB,
  getSingleBlogCategoryFromDB,
  updateSingleBlogCategoryInDB,
  deleteBlogCategoryFromDB,
} = require("../services/blogCategory.service");

exports.createBlogCategory = async (req, res) => {
  try {
    const result = await createBlogCategoryIntoDB(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllBlogCategory = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const result = await getAllBlogCategoryFromDB(searchTerm);
    res.status(200).json({ success: true, data: result, count: result?.length });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleBlogCategory = async (req, res) => {
  try {
    const result = await getSingleBlogCategoryFromDB(req?.params?.id);
    res
      .status(200)
      .json({ success: true, data: result, message: "successfully Get Data" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleBlogCategory = async (req, res) => {
  try {
    const result = await updateSingleBlogCategoryInDB(req.params.id, req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteBlogCategory = async (req, res) => {
  try {
    await deleteBlogCategoryFromDB(req?.params?.id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
