const BlogCategory = require("../models/BlogCategory");
const { ensureUniqueSlug } = require("../utils/slugify");

exports.createBlogCategoryIntoDB = async (data) => {
  data.slug = await ensureUniqueSlug(
    BlogCategory,
    data.slug || data.name,
    null,
    "category"
  );
  return BlogCategory.create(data);
};

exports.getAllBlogCategoryFromDB = async (searchTerm) => {
  let query = {};
  if (searchTerm && searchTerm !== "undefined") {
    query.name = { $regex: searchTerm, $options: "i" };
  }
  return BlogCategory.find(query).sort({ order: 1, createdAt: 1 });
};

exports.getSingleBlogCategoryFromDB = async (id) => BlogCategory.findById(id);

exports.updateSingleBlogCategoryInDB = async (id, data) => {
  if (data.slug) {
    data.slug = await ensureUniqueSlug(BlogCategory, data.slug, id, "category");
  }
  return BlogCategory.findByIdAndUpdate(id, data, { new: true });
};

exports.deleteBlogCategoryFromDB = async (id) => BlogCategory.findByIdAndDelete(id);
