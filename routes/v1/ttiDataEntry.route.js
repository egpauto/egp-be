/**
 * @swagger
 * /api/v1/tti-dataEntry:
 *   get:
 *     summary: Get all TTI tender data
 *     description: Retrieve paginated and formatted TTI tender data entries.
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
 *         description: TTI tender data retrieved successfully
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
 *                         example: "TTI-2026-001"
 *                       title:
 *                         type: string
 *                         example: "IT Equipment Procurement"
 *                       department:
 *                         type: string
 *                         example: "Ministry of ICT"
 *                       organization:
 *                         type: string
 *                         example: "Bangladesh Computer Council"
 *                       locationDistrict:
 *                         type: string
 *                         example: "Dhaka"
 *                       estimatedCost:
 *                         type: number
 *                         example: 2500000
 *                 count:
 *                   type: integer
 *                   description: Total number of TTI tender data entries
 *                   example: 18
 *             example:
 *               success: true
 *               data:
 *                 - tenderId: "TTI-2026-001"
 *                   title: "IT Equipment Procurement"
 *                   department: "Ministry of ICT"
 *                   organization: "Bangladesh Computer Council"
 *                   locationDistrict: "Dhaka"
 *                   estimatedCost: 2500000
 *                 - tenderId: "TTI-2026-002"
 *                   title: "Software License Renewal"
 *                   department: "Ministry of Finance"
 *                   organization: "Finance Division"
 *                   locationDistrict: "Dhaka"
 *                   estimatedCost: 800000
 *               count: 18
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
 * /api/v1/tti-dataEntry/create-tenderId:
 *   post:
 *     summary: Create TTI tender entry
 *     description: Add a new TTI tender data entry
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
 *                 example: "TTI-2026-003"
 *               title:
 *                 type: string
 *                 example: "Server Room Setup"
 *               department:
 *                 type: string
 *                 example: "Ministry of ICT"
 *               organization:
 *                 type: string
 *                 example: "Bangladesh Computer Council"
 *               locationDistrict:
 *                 type: string
 *                 example: "Dhaka"
 *               estimatedCost:
 *                 type: number
 *                 example: 4500000
 *     responses:
 *       201:
 *         description: TTI tender entry created successfully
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

const express = require("express");
const {
  getAllTendersAndFormatForTTI,
  createTenderIdForTTI,
} = require("../../controllers/ttiDataEntry.controller");
const router = express.Router();

router.route("/").get(getAllTendersAndFormatForTTI);
router.route("/create-tenderId").post(createTenderIdForTTI);

module.exports = router;
