/**
 * @swagger
 * /api/v1/tutorials-categories:
 *   get:
 *     summary: Get all tutorial categories
 *     description: Retrieve a list of all tutorial categories, optionally filtered by a search term.
 *     tags: [Category]
 *     parameters:
 *       - in: query
 *         name: searchTerm
 *         schema:
 *           type: string
 *         description: Optional search term to filter categories by name
 *     responses:
 *       200:
 *         description: Tutorial categories retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TutorialCategory'
 *                 count:
 *                   type: integer
 *                   description: Number of categories returned
 *                   example: 3
 *             example:
 *               success: true
 *               data:
 *                 - _id: "507f1f77bcf86cd799439011"
 *                   category: "Tender Preparation"
 *                   subCategories: "OTM Works, OTM Goods"
 *                   createdAt: "2026-01-15T10:30:00.000Z"
 *                   updatedAt: "2026-01-15T10:30:00.000Z"
 *                 - _id: "507f1f77bcf86cd799439012"
 *                   category: "Getting Started"
 *                   subCategories: "Account Setup, Profile Configuration"
 *                   createdAt: "2026-02-20T14:00:00.000Z"
 *                   updatedAt: "2026-02-20T14:00:00.000Z"
 *                 - _id: "507f1f77bcf86cd799439013"
 *                   category: "Payment Guide"
 *                   subCategories: "bKash, Bank Transfer"
 *                   createdAt: "2026-03-10T09:15:00.000Z"
 *                   updatedAt: "2026-03-10T09:15:00.000Z"
 *               count: 3
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Invalid search parameters"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tutorials-categories/create-category:
 *   post:
 *     summary: Create tutorial category
 *     description: Add a new tutorial category
 *     tags: [Category]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category
 *             properties:
 *               category:
 *                 type: string
 *                 description: Name of the tutorial category
 *                 example: "Getting Started"
 *               subCategories:
 *                 type: string
 *                 description: Comma-separated list of sub-category names
 *                 example: "Beginner tutorials"
 *     responses:
 *       201:
 *         description: Tutorial category created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *             example:
 *               success: true
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Category name is required"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tutorials-categories/{id}:
 *   get:
 *     summary: Get tutorial category by ID
 *     description: Retrieve a specific tutorial category by its MongoDB ObjectId
 *     tags: [Category]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The MongoDB ObjectId of the tutorial category
 *     responses:
 *       200:
 *         description: Tutorial category retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/TutorialCategory'
 *                 message:
 *                   type: string
 *                   example: "successfully Get Data"
 *             example:
 *               success: true
 *               data:
 *                 _id: "507f1f77bcf86cd799439011"
 *                 category: "Tender Preparation"
 *                 subCategories: "OTM Works, OTM Goods"
 *                 createdAt: "2026-01-15T10:30:00.000Z"
 *                 updatedAt: "2026-01-15T10:30:00.000Z"
 *               message: "successfully Get Data"
 *       400:
 *         description: Bad request or invalid ID format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Invalid category ID"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   put:
 *     summary: Update tutorial category
 *     description: Update a specific tutorial category by its MongoDB ObjectId
 *     tags: [Category]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The MongoDB ObjectId of the tutorial category to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               category:
 *                 type: string
 *                 example: "Advanced Tender Preparation"
 *               subCategories:
 *                 type: string
 *                 example: "OTM Works, OTM Goods, OTM Services"
 *     responses:
 *       200:
 *         description: Tutorial category updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *             example:
 *               success: true
 *       400:
 *         description: Validation error or invalid ID format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Invalid category ID"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   delete:
 *     summary: Delete tutorial category
 *     description: Remove a tutorial category by its MongoDB ObjectId
 *     tags: [Category]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The MongoDB ObjectId of the tutorial category to delete
 *     responses:
 *       200:
 *         description: Tutorial category deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "successfully Deleted"
 *             example:
 *               success: true
 *               message: "successfully Deleted"
 *       400:
 *         description: Bad request or invalid ID format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Invalid category ID"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const {
  getAllTutorialCategory,
  createTutorialCategory,
  getSingleTutorialCategory,
  updateSingleTutorialCategory,
  deleteTutorialCategory,
} = require("../../controllers/tutorialCategory.controller");

const router = express.Router();

router.route("/").get(getAllTutorialCategory);
router.route("/create-category").post(createTutorialCategory);
router.route("/:id").get(getSingleTutorialCategory);
router.route("/:id").put(updateSingleTutorialCategory);
router.route("/:id").delete(deleteTutorialCategory);

module.exports = router;
