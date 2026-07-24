/**
 * @swagger
 * /api/v1/tenderIds:
 *   get:
 *     summary: Get all tender IDs
 *     description: Retrieve a list of all tender IDs
 *     tags: [Data Entry]
 *     responses:
 *       200:
 *         description: Tender IDs retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenderIds/duplicate:
 *   get:
 *     summary: Get duplicate tender IDs
 *     description: Find and retrieve duplicate tender ID entries
 *     tags: [Data Entry]
 *     responses:
 *       200:
 *         description: Duplicate tender IDs retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenderIds/create-tenderIds:
 *   post:
 *     summary: Create tender IDs
 *     description: Add new tender ID entries
 *     tags: [Data Entry]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Tender IDs created successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenderIds/update-tenderId/{id}:
 *   put:
 *     summary: Update tender ID
 *     description: Update a specific tender ID entry
 *     tags: [Data Entry]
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
 *         description: Tender ID updated successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/tenderIds/delete-tenderId/{id}:
 *   delete:
 *     summary: Delete tender ID
 *     description: Remove a tender ID entry
 *     tags: [Data Entry]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tender ID deleted successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const { getAllTenderId, CreateTenderIds, getDuplicateTenderId, deleteTenderId, updateSingleTenderId, importJson } = require("../../controllers/tenderId.controller");

const router = express.Router();
router.route("/").get(getAllTenderId);
router.route("/duplicate").get(getDuplicateTenderId);
router.route("/create-tenderIds").post(CreateTenderIds);
router.route("/import-json").post(importJson);
router.route("/delete-tenderId/:id").delete(deleteTenderId);
router.route("/update-tenderId/:id").put(updateSingleTenderId);


module.exports = router;
