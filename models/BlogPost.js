const mongoose = require("mongoose");

const BlogPostSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BlogCategory",
      required: [true, "Category is required"],
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    body: {
      type: String,
      required: [true, "Body content is required"],
    },
    tags: {
      type: [String],
      default: [],
    },
    author: {
      type: String,
      default: "eTender BD",
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    seo: {
      metaTitle: { type: String, default: "" },
      metaDescription: { type: String, default: "" },
      keywords: { type: String, default: "" },
      canonical: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

// Full-text search across title + body
BlogPostSchema.index({ title: "text", body: "text" });

module.exports = mongoose.model("BlogPost", BlogPostSchema);
