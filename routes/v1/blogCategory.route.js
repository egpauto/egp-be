const express = require("express");
const router = express.Router();
const { authenticate, authorize } = require("../../middleware/auth");
const {
  getAllBlogCategory,
  createBlogCategory,
  getSingleBlogCategory,
  updateSingleBlogCategory,
  deleteBlogCategory,
} = require("../../controllers/blogCategory.controller");

// Read is public (the public blog page lists categories); writes are admin-only.
const adminOnly = [authenticate, authorize("admin", "superAdmin")];

router.route("/").get(getAllBlogCategory);
router.route("/create-category").post(...adminOnly, createBlogCategory);
router.route("/:id").get(getSingleBlogCategory);
router.route("/:id").put(...adminOnly, updateSingleBlogCategory);
router.route("/:id").delete(...adminOnly, deleteBlogCategory);

module.exports = router;
