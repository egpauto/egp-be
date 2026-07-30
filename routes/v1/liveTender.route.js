/**
 * @swagger
 * tags:
 *   name: LiveTender
 *   description: Live Tender management
 */

/**
 * @swagger
 * /api/v1/live-tenders:
 *   get:
 *     summary: Get all live tenders
 *     tags: [LiveTender]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 50 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search by tenderId, BriefDescriptionofWorks, organization, locationDistrict
 *       - in: query
 *         name: method
 *         schema: { type: string }
 *       - in: query
 *         name: type
 *         schema: { type: string }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, default: createdAt }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *     responses:
 *       200:
 *         description: List of live tenders
 */

/**
 * @swagger
 * /api/v1/live-tenders/import-json:
 *   post:
 *     summary: Bulk create live tenders from JSON upload
 *     tags: [LiveTender]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: array
 *                 items:
 *                   $ref: '#/components/schemas/LiveTenderInput'
 *               - type: object
 *                 properties:
 *                   tenders:
 *                     type: array
 *                     items:
 *                       $ref: '#/components/schemas/LiveTenderInput'
 *     responses:
 *       201:
 *         description: Tenders imported successfully
 *       400:
 *         description: Invalid input
 */

/**
 * @swagger
 * /api/v1/live-tenders/create:
 *   post:
 *     summary: Create a single live tender
 *     tags: [LiveTender]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LiveTenderInput'
 *     responses:
 *       201:
 *         description: Live tender created
 */

/**
 * @swagger
 * /api/v1/live-tenders/tenderId/{tenderId}:
 *   get:
 *     summary: Get live tender by tenderId
 *     tags: [LiveTender]
 *     parameters:
 *       - in: path
 *         name: tenderId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Live tender found
 *       404:
 *         description: Not found
 */

/**
 * @swagger
 * /api/v1/live-tenders/{id}:
 *   get:
 *     summary: Get live tender by MongoDB ID
 *     tags: [LiveTender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Live tender found
 *       404:
 *         description: Not found
 *   patch:
 *     summary: Update live tender (partial)
 *     tags: [LiveTender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LiveTenderInput'
 *     responses:
 *       200:
 *         description: Updated
 *       404:
 *         description: Not found
 *   put:
 *     summary: Update live tender (full replace)
 *     tags: [LiveTender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LiveTenderInput'
 *     responses:
 *       200:
 *         description: Updated
 *       404:
 *         description: Not found
 *   delete:
 *     summary: Delete a live tender
 *     tags: [LiveTender]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Deleted
 *       404:
 *         description: Not found
 */

/**
 * @swagger
 * /api/v1/live-tenders/export-ids:
 *   get:
 *     summary: Export all unique tender IDs from collections
 *     tags: [LiveTender]
 *     responses:
 *       200:
 *         description: List of tender IDs
 */

/**
 * @swagger
 * /api/v1/live-tenders/delete-all:
 *   delete:
 *     summary: Delete ALL live tenders
 *     tags: [LiveTender]
 *     responses:
 *       200:
 *         description: All live tenders deleted
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     LiveTenderInput:
 *       type: object
 *       properties:
 *         tenderId:
 *           type: number
 *           example: 1224100
 *         BriefDescriptionofWorks:
 *           type: string
 *           example: "Supplying of Bricks"
 *         organization:
 *           type: string
 *           example: "Roads & Highways Department (RHD)"
 *         ProcurementType:
 *           type: string
 *           example: "National"
 *         procurementMethod:
 *           type: string
 *           example: "Open Tendering Method (OTM)"
 *         publicationDateTime:
 *           type: string
 *           example: "03-Feb-2026 14:00"
 *         openingDateTime:
 *           type: string
 *           example: "19-Feb-2026 12:30"
 *         locationDistrict:
 *           type: string
 *           example: "Chandpur"
 */

const express = require("express");
const router = express.Router();
const {
    createLiveTender,
    createFromJson,
    getAllLiveTenders,
    getSingleLiveTender,
    getLiveTenderByTenderId,
    updateLiveTender,
    deleteLiveTender,
    deleteAllLiveTenders,
    getLiveTenderStats,
    exportTenderIds,
} = require("../../controllers/liveTender.controller");

const disabledEndpoint = (req, res) => {
    res.status(503).json({
        success: false,
        message: "Something went wrong",
    });
};

// ─── Collection routes ──────────────────────────────────────────────────────
router.route("/").get(getAllLiveTenders);
router.route("/stats").get(getLiveTenderStats);
router.route("/export-ids").get(exportTenderIds);
router.route("/create").post(disabledEndpoint); // Temporarily disabled
router.route("/import-json").post(disabledEndpoint); // Temporarily disabled
router.route("/delete-all").delete(deleteAllLiveTenders);

// ── Lookup by tenderId ─────────────────────────────────────────────────────
router.route("/tenderId/:tenderId").get(getLiveTenderByTenderId);

// ── Single-item routes by MongoDB _id ─────────────────────────────────────
router
    .route("/:id")
    .get(getSingleLiveTender)
    .patch(updateLiveTender)
    .put(updateLiveTender)
    .delete(deleteLiveTender);

module.exports = router;
