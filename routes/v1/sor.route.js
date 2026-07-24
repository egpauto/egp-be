/**
 * @swagger
 * /api/v1/sor:
 *   get:
 *     summary: Get all SOR entries
 *     description: Retrieve all Schedule of Rates entries
 *     tags: [SOR]
 *     responses:
 *       200:
 *         description: SOR entries retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *              type: object
 *              properties:
 *                success:
 *                  type: boolean
 *                  example: true
 *                data:
 *                  type: array
 *                  items:
 *                    $ref: '#/components/schemas/SOR'
 *                count:
 *                  type: integer
 *                  example: 150
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/sor/similar-rates:
 *   get:
 *     summary: Get SOR entries with similar rates
 *     description: Retrieve SOR entries that have similar or matching rates for comparison
 *     tags: [SOR]
 *     parameters:
 *       - in: query
 *         name: description
 *         schema:
 *           type: string
 *         description: Search by description keyword
 *       - in: query
 *         name: rate
 *         schema:
 *           type: number
 *         description: Filter by rate value
 *     responses:
 *       200:
 *         description: Similar rate SOR entries retrieved
 *         content:
 *           application/json:
 *             schema:
 *              type: object
 *              properties:
 *                success:
 *                  type: boolean
 *                  example: true
 *                data:
 *                  type: array
 *                  items:
 *                    $ref: '#/components/schemas/SOR'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/sor/create-sor:
 *   post:
 *     summary: Create SOR entry
 *     description: Add a new Schedule of Rates entry
 *     tags: [SOR]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [description, unit, rate]
 *             properties:
 *               description:
 *                 type: string
 *                 example: "Earth work in excavation by manual means"
 *               unit:
 *                 type: string
 *                 example: "CUM"
 *               rate:
 *                 type: number
 *                 example: 250.50
 *               category:
 *                 type: string
 *                 example: "Earth Work"
 *     responses:
 *       201:
 *         description: SOR entry created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/sor/update-sor/{id}:
 *   put:
 *     summary: Update SOR entry
 *     description: Update a specific Schedule of Rates entry by ID
 *     tags: [SOR]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: SOR entry MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *                 example: "Earth work in excavation by mechanical means"
 *               unit:
 *                 type: string
 *                 example: "CUM"
 *               rate:
 *                 type: number
 *                 example: 300.00
 *               category:
 *                 type: string
 *                 example: "Earth Work"
 *     responses:
 *       200:
 *         description: SOR entry updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/sor/delete-sor/{id}:
 *   delete:
 *     summary: Delete SOR entry
 *     description: Remove a Schedule of Rates entry by ID
 *     tags: [SOR]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: SOR entry MongoDB ID
 *     responses:
 *       200:
 *         description: SOR entry deleted successfully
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
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const router = express.Router();
const { createSOR, getAllSOR, updateSingleSOR, deleteSOR, getAllSimilarRateSOR } = require("../../controllers/SOR.Controller");

router.route("/").get(getAllSOR);
router.route("/similar-rates").get(getAllSimilarRateSOR);
router.route("/create-sor").post(createSOR);
router.route("/update-sor/:id").put(updateSingleSOR);
router.route("/delete-sor/:id").delete(deleteSOR);

module.exports = router;
