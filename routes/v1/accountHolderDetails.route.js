/**
 * @swagger
 * /api/v1/accounts/user:
 *   get:
 *     summary: Get user's account holder emails
 *     description: Retrieve all EGP email accounts for the authenticated user
 *     tags: [Account]
 *     responses:
 *       200:
 *         description: Account holder emails retrieved successfully
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/accounts/egp-email:
 *   get:
 *     summary: Get account holder by EGP email
 *     description: Retrieve account holder details by EGP email
 *     tags: [Account]
 *     parameters:
 *       - in: query
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         description: EGP email address
 *     responses:
 *       200:
 *         description: Account holder details retrieved successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/accounts/create-account-holder-details:
 *   post:
 *     summary: Create account holder details
 *     description: Add new account holder information
 *     tags: [Account]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               egpEmail:
 *                 type: string
 *                 example: "user@egp.gov.bd"
 *               password:
 *                 type: string
 *                 example: "password123"
 *               userId:
 *                 type: string
 *                 example: "1001"
 *     responses:
 *       201:
 *         description: Account holder created successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/accounts/{id}:
 *   get:
 *     summary: Get account holder by ID
 *     description: Retrieve account holder details by MongoDB ID
 *     tags: [Account]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Account holder retrieved successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   put:
 *     summary: Update account holder
 *     description: Update account holder details
 *     tags: [Account]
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
 *         description: Account holder updated successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   delete:
 *     summary: Delete account holder
 *     description: Remove account holder details
 *     tags: [Account]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Account holder deleted successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");

const { createAccountHolderDetails, getSingleAccountHolderDetails, getAccountHolderEgpMail, getSingleAccountHolderDetailsById, updateSingleAccountHolder, deleteAccountHolder } = require("../../controllers/accountHolderDetails.controller");


const router = express.Router();


router.route("/user").get(getAccountHolderEgpMail);
router.route("/egp-email").get(getSingleAccountHolderDetails);
router.route("/create-account-holder-details").post(createAccountHolderDetails);
router.route("/:id").get(getSingleAccountHolderDetailsById);
router.route("/:id").put(updateSingleAccountHolder);
router.route("/:id").delete(deleteAccountHolder);


module.exports = router;