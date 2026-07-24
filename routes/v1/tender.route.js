/**
 * @swagger
 * /api/v1/tenders:
 *   get:
 *     summary: Get all tenders
 *     description: Retrieve a list of all tenders
 *     tags: [Tender]
 *     responses:
 *       200:
 *         description: List of tenders retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 tenders:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Tender'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/create-tender:
 *   post:
 *     summary: Create a new tender
 *     description: Create a new tender entry
 *     tags: [Tender]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tenderId:
 *                 type: string
 *                 example: "TND-2024-001"
 *               title:
 *                 type: string
 *                 example: "Construction of Road"
 *               department:
 *                 type: string
 *                 example: "Public Works Department"
 *               category:
 *                 type: string
 *                 example: "Construction"
 *               procurementMethod:
 *                 type: string
 *                 example: "Open Tender"
 *     responses:
 *       201:
 *         description: Tender created successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/create-multiple-tender:
 *   post:
 *     summary: Create multiple tenders
 *     description: Bulk create tender entries
 *     tags: [Tender]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tenders:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       201:
 *         description: Tenders created successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/tender-departments:
 *   get:
 *     summary: Get all departments
 *     description: Retrieve list of all tender departments
 *     tags: [Tender]
 *     responses:
 *       200:
 *         description: Departments retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/tender-method-counts:
 *   get:
 *     summary: Get procurement method counts
 *     description: Get count of tenders by procurement method
 *     tags: [Tender]
 *     responses:
 *       200:
 *         description: Method counts retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/tender-null-category:
 *   get:
 *     summary: Get tenders with null category
 *     description: Retrieve tenders that don't have a category assigned
 *     tags: [Tender]
 *     responses:
 *       200:
 *         description: Tenders retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/skipped-tenders:
 *   get:
 *     summary: Get skipped tenders
 *     description: Retrieve all skipped tenders
 *     tags: [Tender]
 *     responses:
 *       200:
 *         description: Skipped tenders retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/tender-categories:
 *   get:
 *     summary: Get all tender categories
 *     description: Retrieve list of all tender categories
 *     tags: [Tender]
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/method/{method}:
 *   get:
 *     summary: Get tenders by procurement method
 *     description: Retrieve tenders filtered by specific procurement method
 *     tags: [Tender]
 *     parameters:
 *       - in: path
 *         name: method
 *         required: true
 *         schema:
 *           type: string
 *         description: Procurement method
 *         example: "Open Tender"
 *     responses:
 *       200:
 *         description: Tenders retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/tenderId/{id}:
 *   get:
 *     summary: Get tender by tender ID
 *     description: Retrieve a specific tender by its tender ID
 *     tags: [Tender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Tender ID
 *         example: "TND-2024-001"
 *     responses:
 *       200:
 *         description: Tender retrieved successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   put:
 *     summary: Update tender by tender ID
 *     description: Update a specific tender by its tender ID
 *     tags: [Tender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Tender ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Tender updated successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenders/{id}:
 *   get:
 *     summary: Get tender by MongoDB ID
 *     description: Retrieve a specific tender by its MongoDB ObjectId
 *     tags: [Tender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Tender retrieved successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   patch:
 *     summary: Update tender (partial)
 *     description: Update specific fields of a tender by its MongoDB ObjectId
 *     tags: [Tender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Tender updated successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   put:
 *     summary: Update tender (full)
 *     description: Update a tender by its MongoDB ObjectId
 *     tags: [Tender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Tender updated successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   delete:
 *     summary: Delete tender
 *     description: Delete a specific tender by its MongoDB ObjectId
 *     tags: [Tender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Tender deleted successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const {
  getAllTender,
  createTender,
  getSingleTender,
  updateSingleTender,
  deleteTender,
  getAllDepartment,
  getAllTenderCategory,
  getAllTenderLocations,
  getTenderFilterCounts,
  getAllSpecificMethodTenders,
  getSingleTenderByTenderId,
  getAllNullCategoryTenders,
  getProcurementMethodCounts,
  createMultipleTender,
  getAllSkippedTenders,
  updateTenderById,
  checkTenderIds,
} = require("../../controllers/tender.controller");
const router = express.Router();

router.route("/").get(getAllTender);
router.route("/tender-departments").get(getAllDepartment);
router.route("/tender-method-counts").get(getProcurementMethodCounts);
router.route("/tender-filter-counts").get(getTenderFilterCounts);
router.route("/tender-null-category").get(getAllNullCategoryTenders);
router.route("/skipped-tenders").get(getAllSkippedTenders);
router.route("/tender-categories").get(getAllTenderCategory);
router.route("/tender-locations").get(getAllTenderLocations);
router.route("/check-tender-ids").post(checkTenderIds);
router.route("/create-tender").post(createTender);
router.route("/create-multiple-tender").post(createMultipleTender);
router.route("/method/:method").get(getAllSpecificMethodTenders);
router.route("/tenderId/:id").get(getSingleTenderByTenderId);
router.route("/tenderId/:id").put(updateSingleTender);
router.route("/:id").get(getSingleTender).patch(updateTenderById).put(updateTenderById);
router.route("/:id").delete(deleteTender);
module.exports = router;
