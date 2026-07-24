/**
 * @swagger
 * /api/v1/tender-categories:
 *   get:
 *     summary: Get all tender categories
 *     description: Retrieve a list of all tender categories
 *     tags: [Category]
 *     responses:
 *       200:
 *         description: Tender categories retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "6627c1f8e4b0a1d4c8e9fabc"
 *                       sub_cat_id:
 *                         type: number
 *                         example: 101
 *                       sub_cat_name:
 *                         type: string
 *                         example: "Road Construction"
 *                       cat_id:
 *                         type: number
 *                         example: 10
 *                       cat_name:
 *                         type: string
 *                         example: "Construction"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9fabc"
 *                   sub_cat_id: 101
 *                   sub_cat_name: "Road Construction"
 *                   cat_id: 10
 *                   cat_name: "Construction"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *                 - _id: "6627c1f8e4b0a1d4c8e9fabd"
 *                   sub_cat_id: 102
 *                   sub_cat_name: "Bridge Construction"
 *                   cat_id: 10
 *                   cat_name: "Construction"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *                 - _id: "6627c1f8e4b0a1d4c8e9fabe"
 *                   sub_cat_id: 201
 *                   sub_cat_name: "IT Equipment Supply"
 *                   cat_id: 20
 *                   cat_name: "Supply"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tender-categories/with-pagination:
 *   get:
 *     summary: Get tender categories with pagination
 *     description: Retrieve tender categories with pagination support
 *     tags: [Category]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Tender categories retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "6627c1f8e4b0a1d4c8e9fabc"
 *                       sub_cat_id:
 *                         type: number
 *                         example: 101
 *                       sub_cat_name:
 *                         type: string
 *                         example: "Road Construction"
 *                       cat_id:
 *                         type: number
 *                         example: 10
 *                       cat_name:
 *                         type: string
 *                         example: "Construction"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *                     totalCount:
 *                       type: integer
 *                       example: 25
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     hasNextPage:
 *                       type: boolean
 *                       example: true
 *                     hasPreviousPage:
 *                       type: boolean
 *                       example: false
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9fabc"
 *                   sub_cat_id: 101
 *                   sub_cat_name: "Road Construction"
 *                   cat_id: 10
 *                   cat_name: "Construction"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *                 - _id: "6627c1f8e4b0a1d4c8e9fabd"
 *                   sub_cat_id: 102
 *                   sub_cat_name: "Bridge Construction"
 *                   cat_id: 10
 *                   cat_name: "Construction"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *               pagination:
 *                 currentPage: 1
 *                 totalPages: 3
 *                 totalCount: 25
 *                 limit: 10
 *                 hasNextPage: true
 *                 hasPreviousPage: false
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tender-categories/create-category:
 *   post:
 *     summary: Create tender category
 *     description: Add a new tender category
 *     tags: [Category]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Construction"
 *               description:
 *                 type: string
 *                 example: "Construction related tenders"
 *     responses:
 *       201:
 *         description: Tender category created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "6627c1f8e4b0a1d4c8e9fabc"
 *                     sub_cat_id:
 *                       type: number
 *                       example: 101
 *                     sub_cat_name:
 *                       type: string
 *                       example: "Road Construction"
 *                     cat_id:
 *                       type: number
 *                       example: 10
 *                     cat_name:
 *                       type: string
 *                       example: "Construction"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T10:30:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T10:30:00.000Z"
 *                 message:
 *                   type: string
 *                   example: "Tender category created successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9fabc"
 *                 sub_cat_id: 101
 *                 sub_cat_name: "Road Construction"
 *                 cat_id: 10
 *                 cat_name: "Construction"
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Tender category created successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tender-categories/delete-category/{id}:
 *   delete:
 *     summary: Delete tender category
 *     description: Remove a tender category
 *     tags: [Category]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Tender category ID to delete
 *     responses:
 *       200:
 *         description: Tender category deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "6627c1f8e4b0a1d4c8e9fabc"
 *                     sub_cat_id:
 *                       type: number
 *                       example: 101
 *                     sub_cat_name:
 *                       type: string
 *                       example: "Road Construction"
 *                     cat_id:
 *                       type: number
 *                       example: 10
 *                     cat_name:
 *                       type: string
 *                       example: "Construction"
 *                 message:
 *                   type: string
 *                   example: "Tender category deleted successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9fabc"
 *                 sub_cat_id: 101
 *                 sub_cat_name: "Road Construction"
 *                 cat_id: 10
 *                 cat_name: "Construction"
 *               message: "Tender category deleted successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const { getAllTenderCategory, createTenderCategory, deleteTenderCategory, getAllTenderCategoriesWithPagination } = require("../../controllers/tenderCategory.controller");

const router = express.Router();

router.route("/").get(getAllTenderCategory);
router.route("/with-pagination").get(getAllTenderCategoriesWithPagination);
router.route("/create-category").post(createTenderCategory);
router.route("/delete-category/:id").delete(deleteTenderCategory);


module.exports = router;
