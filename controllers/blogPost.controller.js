const {
  createBlogPostIntoDB,
  getAllBlogPostFromDB,
  getBlogPostBySlugFromDB,
  getSingleBlogPostFromDB,
  updateSingleBlogPostInDB,
  deleteBlogPostFromDB,
} = require("../services/blogPost.service");

const isAdmin = (req) =>
  !!req.user && (req.user.role === "admin" || req.user.role === "superAdmin");

exports.createBlogPost = async (req, res) => {
  try {
    const result = await createBlogPostIntoDB(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Public list: only published posts. Admins (via optionalAuthenticate) may
// filter by status to manage drafts — non-admins can never see drafts.
exports.getAllBlogPost = async (req, res) => {
  try {
    const { searchTerm, category, status, page, limit } = req.query;
    const result = await getAllBlogPostFromDB({
      searchTerm,
      category,
      status,
      page,
      limit,
      includeDrafts: isAdmin(req),
    });
    res.status(200).json({ success: true, data: result.items, count: result.count });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getBlogPostBySlug = async (req, res) => {
  try {
    const result = await getBlogPostBySlugFromDB(req.params.slug);
    if (!result) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSingleBlogPost = async (req, res) => {
  try {
    const result = await getSingleBlogPostFromDB(req.params.id);
    if (!result) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateSingleBlogPost = async (req, res) => {
  try {
    const result = await updateSingleBlogPostInDB(req.params.id, req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteBlogPost = async (req, res) => {
  try {
    await deleteBlogPostFromDB(req.params.id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
