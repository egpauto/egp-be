const mongoose = require("mongoose");
const BlogPost = require("../models/BlogPost");
const BlogCategory = require("../models/BlogCategory");
const { ensureUniqueSlug } = require("../utils/slugify");

const POPULATE = { path: "category", select: "name slug order isActive" };

// Normalise incoming payload: accept category by id OR slug, tags as array, etc.
const normalisePayload = async (data) => {
  const next = { ...data };

  if (
    next.category &&
    typeof next.category === "string" &&
    !mongoose.isValidObjectId(next.category)
  ) {
    // category passed as a slug (form-friendly) → resolve to ObjectId
    const cat = await BlogCategory.findOne({ slug: next.category }).lean().select("_id");
    if (cat) next.category = cat._id;
  }

  if (typeof next.tags === "string") {
    next.tags = next.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }

  if (next.featured !== undefined) {
    next.featured = next.featured === true || next.featured === "true";
  }

  return next;
};

exports.createBlogPostIntoDB = async (data) => {
  const payload = await normalisePayload(data);
  payload.slug = await ensureUniqueSlug(BlogPost, payload.slug || payload.title, null, "post");
  if (payload.status === "published" && !payload.publishedAt) {
    payload.publishedAt = new Date();
  }
  return BlogPost.create(payload);
};

exports.getAllBlogPostFromDB = async ({
  searchTerm,
  category,
  status,
  page = 1,
  limit = 20,
  includeDrafts = false,
}) => {
  const query = {};

  // Public callers never see drafts, regardless of query string.
  if (!includeDrafts) {
    query.status = "published";
  } else if (status && ["draft", "published"].includes(status)) {
    query.status = status;
  }

  if (category) {
    const cat = await BlogCategory.findOne({ slug: category }).lean().select("_id");
    query.category = cat ? cat._id : null;
  }

  if (searchTerm && searchTerm !== "undefined") {
    query.$text = { $search: searchTerm };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [items, count] = await Promise.all([
    BlogPost.find(query)
      .populate(POPULATE)
      // List views (sidebar nav, admin table) never need the full markdown body.
      .select("-body")
      .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    BlogPost.countDocuments(query),
  ]);

  return { items, count };
};

exports.getBlogPostBySlugFromDB = async (slug) =>
  BlogPost.findOne({ slug, status: "published" }).populate(POPULATE).lean();

exports.getSingleBlogPostFromDB = async (id) =>
  BlogPost.findById(id).populate(POPULATE).lean();

exports.updateSingleBlogPostInDB = async (id, data) => {
  const payload = await normalisePayload(data);

  if (payload.slug) {
    payload.slug = await ensureUniqueSlug(BlogPost, payload.slug, id, "post");
  }

  // Stamp publishedAt the first time a post is published.
  if (payload.status === "published") {
    const existing = await BlogPost.findById(id).lean().select("publishedAt");
    if (existing && !existing.publishedAt) payload.publishedAt = new Date();
  }

  return BlogPost.findByIdAndUpdate(id, payload, { new: true });
};

exports.deleteBlogPostFromDB = async (id) => BlogPost.findByIdAndDelete(id);
