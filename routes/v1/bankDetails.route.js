/**
 * @swagger
 * /api/v1/banks/user:
 *   get:
 *     summary: Get user's bank details
 *     description: Retrieve bank details for the authenticated user
 *     tags: [Bank]
 *     responses:
 *       200:
 *         description: Bank details retrieved successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/banks/create-bank-details:
 *   post:
 *     summary: Create bank details
 *     description: Add bank account details for a user
 *     tags: [Bank]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bankName:
 *                 type: string
 *                 example: "Dutch Bangla Bank"
 *               accountNumber:
 *                 type: string
 *                 example: "1234567890"
 *               accountHolderName:
 *                 type: string
 *                 example: "John Doe"
 *               branchName:
 *                 type: string
 *                 example: "Dhaka Main Branch"
 *     responses:
 *       201:
 *         description: Bank details created successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const {
  createBankDetails,
  getSingleBankDetails,
} = require("../../controllers/bankDetails.controller");

const router = express.Router();

router.route("/user").get(getSingleBankDetails);
router.route("/create-bank-details").post(createBankDetails);

module.exports = router;
