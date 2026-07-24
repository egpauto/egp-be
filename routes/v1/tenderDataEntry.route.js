/**
 * @swagger
 * /api/v1/tender-dataEntry:
 *   get:
 *     summary: Get all tender data entries
 *     description: Retrieve paginated and formatted tender data entries.
 *     tags: [Data Entry]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Tender data entries retrieved successfully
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
 *                       tenderId:
 *                         type: string
 *                         example: "TND-2026-001"
 *                       title:
 *                         type: string
 *                         example: "Construction of Bridge"
 *                       department:
 *                         type: string
 *                         example: "Public Works Department"
 *                       organization:
 *                         type: string
 *                         example: "Roads & Highways Department"
 *                       locationDistrict:
 *                         type: string
 *                         example: "Dhaka"
 *                       estimatedCost:
 *                         type: number
 *                         example: 5000000
 *                 count:
 *                   type: integer
 *                   description: Total number of tender data entries
 *                   example: 42
 *             example:
 *               success: true
 *               data:
 *                 - tenderId: "TND-2026-001"
 *                   title: "Construction of Bridge"
 *                   department: "Public Works Department"
 *                   organization: "Roads & Highways Department"
 *                   locationDistrict: "Dhaka"
 *                   estimatedCost: 5000000
 *                 - tenderId: "TND-2026-002"
 *                   title: "Supply of Office Equipment"
 *                   department: "Ministry of Education"
 *                   organization: "Directorate of Secondary Education"
 *                   locationDistrict: "Chattogram"
 *                   estimatedCost: 1200000
 *               count: 42
 *       400:
 *         description: Bad request or query parameter error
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
 *               message: "Invalid query parameters"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tender-dataEntry/create-tenderId:
 *   post:
 *     summary: Create tender data entry
 *     description: Add a new tender data entry with ID
 *     tags: [Data Entry]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tenderId:
 *                 type: string
 *                 example: "TND-2026-003"
 *               title:
 *                 type: string
 *                 example: "Road Maintenance Work"
 *               department:
 *                 type: string
 *                 example: "Local Government Engineering Department"
 *               organization:
 *                 type: string
 *                 example: "LGED Dhaka"
 *               locationDistrict:
 *                 type: string
 *                 example: "Dhaka"
 *               estimatedCost:
 *                 type: number
 *                 example: 3500000
 *     responses:
 *       201:
 *         description: Tender data entry created successfully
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
 *               message: "Tender ID is required"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tender-dataEntry/{id}:
 *   delete:
 *     summary: Delete tender data entry
 *     description: Remove a tender data entry by its database ID
 *     tags: [Data Entry]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The MongoDB ObjectId of the tender data entry to delete
 *     responses:
 *       200:
 *         description: Tender data entry deleted successfully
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
 *               message: "Invalid entry ID"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const { createTenderId, getAllTendersAndFormat, deleteTenderDataEntry } = require("../../controllers/tenderDataEntry.controller");
const router = express.Router();


router.route("/").get(getAllTendersAndFormat);
router.route("/create-tenderId").post(createTenderId);
router.route("/:id").delete(deleteTenderDataEntry);


module.exports = router;
