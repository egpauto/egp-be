/**
 * @swagger
 * /api/v1/company-profile/create-company-profile:
 *   post:
 *     summary: Create company profile
 *     description: Add company profile information
 *     tags: [Company]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Company profile created successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/company-profile/single-profile-information:
 *   get:
 *     summary: Get company profile
 *     description: Retrieve company profile information
 *     tags: [Company]
 *     responses:
 *       200:
 *         description: Company profile retrieved successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const { createCompanyProfile, getSingleCompanyProfile } = require("../../controllers/companyProfile.controller");



const router = express.Router();

// router.route("/").get(getAllTenderPreparation);
router.route("/create-company-profile").post(createCompanyProfile);
router.route("/single-profile-information").get(getSingleCompanyProfile);


module.exports = router;
