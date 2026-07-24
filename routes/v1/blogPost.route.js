const express = require("express");
const router = express.Router();
const { authenticate, authorize, optionalAuthenticate } = require("../../middleware/auth");
const {
  getAllBlogPost,
  getBlogPostBySlug,
  getSingleBlogPost,
  createBlogPost,
  updateSingleBlogPost,
  deleteBlogPost,
} = require("../../controllers/blogPost.controller");

// Public list/by-slug are read-only and only ever return published posts.
// Drafts surface only when an admin token is present (see getAllBlogPost).
const adminOnly = [authenticate, authorize("admin", "superAdmin")];

router.route("/").get(optionalAuthenticate, getAllBlogPost);
router.route("/by-slug/:slug").get(getBlogPostBySlug);
router.route("/create-post").post(...adminOnly, createBlogPost);
router.route("/:id").get(...adminOnly, getSingleBlogPost);
router.route("/:id").put(...adminOnly, updateSingleBlogPost);
router.route("/:id").delete(...adminOnly, deleteBlogPost);

module.exports = router;
