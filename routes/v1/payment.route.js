/**
 * @swagger
 * /api/v1/payments/create-payment:
 *   post:
 *     summary: Create a payment
 *     description: Process a new payment transaction. The payment is credited to the user's wallet balance identified by the transactionReference field.
 *     tags: [Payment]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - wallet
 *               - transactionId
 *               - transactionType
 *               - transactionAmount
 *               - transactionReference
 *             properties:
 *               wallet:
 *                 type: number
 *                 description: Current wallet amount before this transaction
 *                 example: 500
 *               transactionId:
 *                 type: string
 *                 description: Unique transaction identifier
 *                 example: "TXN-2026-001"
 *               transactionType:
 *                 type: string
 *                 description: Type of the transaction (e.g. deposit, withdrawal)
 *                 example: "deposit"
 *               transactionAmount:
 *                 type: number
 *                 description: Amount to be credited to the user wallet
 *                 example: 1000
 *               transactionReference:
 *                 type: string
 *                 description: User ID used to look up the user whose wallet is being credited
 *                 example: "1001"
 *               others:
 *                 type: string
 *                 description: Additional notes or remarks about the payment
 *                 example: "Wallet top-up via bKash"
 *     responses:
 *       201:
 *         description: Payment created successfully and wallet balance updated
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
 *         description: Validation error or user not found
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
 *             examples:
 *               userNotFound:
 *                 summary: No user with the given reference
 *                 value:
 *                   success: false
 *                   message: "No user found with the provided transaction reference."
 *               validationFailed:
 *                 summary: Missing required fields
 *                 value:
 *                   success: false
 *                   message: "Validation failed"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const { createPayment } = require("../../controllers/payment.controller");
const router = express.Router();


router.route("/create-payment").post(createPayment);


module.exports = router;
