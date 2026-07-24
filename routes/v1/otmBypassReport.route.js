/**
 * @swagger
 * /api/v1/otm-bypass-report:
 *   post:
 *     summary: Create OTM Bypass Report
 *     description: Submit a new OTM bypass report entry
 *     tags: [OTM Bypass Report]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OtmBypassReport'
 *     responses:
 *       201:
 *         description: Report created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/OtmBypassReport'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *   get:
 *     summary: Get all OTM Bypass Reports
 *     description: Retrieve all OTM bypass reports with optional filtering
 *     tags: [OTM Bypass Report]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected]
 *     responses:
 *       200:
 *         description: Reports retrieved successfully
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
 *                     $ref: '#/components/schemas/OtmBypassReport'
 *                 count:
 *                   type: integer
 *                   example: 10
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/otm-bypass-report/user:
 *   get:
 *     summary: Get user's bypass reports
 *     description: Retrieve all OTM bypass reports for a specific user
 *     tags: [OTM Bypass Report]
 *     parameters:
 *       - in: query
 *         name: user_email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: User email address
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: User reports retrieved successfully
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
 *                     $ref: '#/components/schemas/OtmBypassReport'
 *                 count:
 *                   type: integer
 *                   example: 5
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */

/**
 * @swagger
 * /api/v1/otm-bypass-report/count:
 *   get:
 *     summary: Get user report counts by status
 *     description: Get count of bypass reports grouped by status for a user
 *     tags: [OTM Bypass Report]
 *     parameters:
 *       - in: query
 *         name: user_email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *     responses:
 *       200:
 *         description: Report counts retrieved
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
 *                     pending:
 *                       type: integer
 *                       example: 3
 *                     approved:
 *                       type: integer
 *                       example: 5
 *                     rejected:
 *                       type: integer
 *                       example: 1
 *                     total:
 *                       type: integer
 *                       example: 9
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */

/**
 * @swagger
 * /api/v1/otm-bypass-report/update-status:
 *   patch:
 *     summary: Update report status by ID
 *     description: Update the status of a bypass report
 *     tags: [OTM Bypass Report]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, status]
 *             properties:
 *               id:
 *                 type: string
 *                 description: Report MongoDB ID
 *                 example: "507f1f77bcf86cd799439011"
 *               status:
 *                 type: string
 *                 enum: [pending, approved, rejected]
 *                 example: "approved"
 *     responses:
 *       200:
 *         description: Status updated successfully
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
 *                   example: "Report status updated"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */

/**
 * @swagger
 * /api/v1/otm-bypass-report/update-status-by-query:
 *   patch:
 *     summary: Update report status by query
 *     description: Update report status using invoice_no or tender_id as identifier
 *     tags: [OTM Bypass Report]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               invoice_no:
 *                 type: string
 *                 description: Invoice number
 *                 example: "INV-2024-001"
 *               tender_id:
 *                 type: number
 *                 description: Tender ID
 *                 example: 1234567
 *               status:
 *                 type: string
 *                 enum: [pending, approved, rejected]
 *                 example: "approved"
 *     responses:
 *       200:
 *         description: Status updated successfully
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
 *                   example: "Report status updated"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */

/**
 * @swagger
 * /api/v1/otm-bypass-report/{tenderId}:
 *   get:
 *     summary: Get report by Tender ID
 *     description: Retrieve a single OTM bypass report by its tender ID
 *     tags: [OTM Bypass Report]
 *     parameters:
 *       - in: path
 *         name: tenderId
 *         required: true
 *         schema:
 *           type: string
 *         description: Tender ID
 *     responses:
 *       200:
 *         description: Report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/OtmBypassReport'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */

const express = require("express");
const {
  createReport,
  getReports,
  getSingleReportByTenderId,
  getUserReports,
  updateReportStatus,
  updateStatusByQuery,
  getUserReportsCount
} = require("../../controllers/otmBypassReport.controller");
const { validateOtmBypassReport } = require("../../middleware/validation");

const router = express.Router();

router.route("/")
  .post(validateOtmBypassReport, createReport)
  .get(getReports);

router.route("/user")
  .get(getUserReports);

router.route("/count")
  .get(getUserReportsCount);

router.route("/update-status")
  .patch(updateReportStatus);

router.route("/update-status-by-query")
  .patch(updateStatusByQuery);

router.route("/:tenderId")
  .get(getSingleReportByTenderId);

module.exports = router;
