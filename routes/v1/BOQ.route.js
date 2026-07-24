/**
 * @swagger
 * /api/v1/BOQ:
 *   get:
 *     summary: Get all BOQ entries
 *     description: Retrieve all Bill of Quantities entries
 *     tags: [Other]
 *     responses:
 *       200:
 *         description: BOQ entries retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/BOQ/create-BOQ:
 *   post:
 *     summary: Create BOQ entry
 *     description: Add a new Bill of Quantities entry
 *     tags: [Other]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: BOQ entry created successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const { createBOQ, getAllBOQ, getBOQByTenderId } = require("../../controllers/BOQ.controller");



const router = express.Router();

router.route("/").get(getAllBOQ);
router.route("/create-BOQ").post(createBOQ);
router.route("/tenderId/:tenderId").get(getBOQByTenderId);
// router.route("/:id").get(getSingleTenderPreparation);


module.exports = router;
