/**
 * @swagger
 * /api/v1/tender-preparation:
 *   get:
 *     summary: Get all tender preparations
 *     description: Retrieve all tender preparation entries
 *     tags: [Other]
 *     responses:
 *       200:
 *         description: Tender preparations retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tender-preparation/create-tender-preparation:
 *   post:
 *     summary: Create tender preparation
 *     description: Add a new tender preparation entry
 *     tags: [Other]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - egpEmail
 *               - tenderId
 *               - tenderType
 *             properties:
 *               egpEmail:
 *                 type: string
 *                 description: EGP email address
 *               egpCompanyName:
 *                 type: string
 *                 description: EGP company name
 *               tenderId:
 *                 type: number
 *                 description: Tender ID
 *               tenderType:
 *                 type: string
 *                 enum: [OTM Goods, OTM Works]
 *                 description: Type of tender
 *               lineOfCredit:
 *                 type: string
 *                 enum: [Yes, No]
 *                 description: Line of credit status
 *               payOrderStatus:
 *                 type: string
 *                 enum: [Yes, No]
 *                 description: Pay order status
 *               status:
 *                 type: string
 *                 enum: [under_preparation, wait_for_submit, submitted, archived]
 *                 description: Status of tender preparation
 *                 default: under_preparation
 *     responses:
 *       201:
 *         description: Tender preparation created successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tender-preparation/{id}:
 *   get:
 *     summary: Get tender preparation by ID
 *     description: Retrieve a specific tender preparation
 *     tags: [Other]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tender preparation retrieved successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tender-preparation/{id}:
 *   patch:
 *     summary: Update tender preparation by ID
 *     description: Update specific tender preparation
 *     tags: [Other]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Tender preparation updated successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const {
  createTenderPreparation,
  getAllTenderPreparation,
  getSingleTenderPreparation,
  updateTenderPreparation,
  getTenderIdTenderPreparation,
  deleteTenderPreparation,
  clearBOQItems,
} = require("../../controllers/tenderPreparation.controller");

const { authenticate } = require("../../middleware/auth");

const router = express.Router();
// authenticate,
router.route("/").get(authenticate, getAllTenderPreparation);
router.route("/tenderId/:tenderId").get(getTenderIdTenderPreparation);
router
  .route("/create-tender-preparation")
  .post(authenticate, createTenderPreparation);
router.route("/clear-boq-items/:id").patch(clearBOQItems);
router.route("/delete-tender-preparation/:id").delete(deleteTenderPreparation);
router
  .route("/:id")
  .get(getSingleTenderPreparation)
  .patch(updateTenderPreparation);

module.exports = router;
