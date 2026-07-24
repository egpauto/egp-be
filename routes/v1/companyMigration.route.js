/**
 * @swagger
 * /api/v1/companyMigration:
 *   get:
 *     summary: Get all company migrations
 *     description: Retrieve a list of all company migration requests
 *     tags: [Company]
 *     responses:
 *       200:
 *         description: Company migrations retrieved successfully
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
 *                     $ref: '#/components/schemas/CompanyMigration'
 *                 count:
 *                   type: integer
 *                   example: 2
 *             example:
 *               success: true
 *               data:
 *                 - _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                   egpEmail: "contractor@egp.gov.bd"
 *                   egpLoginKey: "encryptedLoginKey123"
 *                   companyName: "ABC Construction Ltd"
 *                   user: "user@example.com"
 *                   isUpToDate: false
 *                   bankName: "Sonali Bank"
 *                   bankAddress: "Dhaka Main Branch"
 *                   companyAddress: "123 Gulshan, Dhaka"
 *                   proprietorName: "John Doe"
 *                   nid: "1234567890"
 *                   trade: "trade_cert.pdf"
 *                   tin: "tin_cert.pdf"
 *                   vat: "vat_cert.pdf"
 *                   departmentLicenses:
 *                     roads: "road_license.pdf"
 *                     bridges: "bridge_license.pdf"
 *                   bankDetails:
 *                     - bankAccountName: "Sonali Bank"
 *                       bankAccountNumber: "1234567890"
 *                       holderName: "ABC Construction Ltd"
 *                   createdAt: "2024-01-15T10:30:00.000Z"
 *                   updatedAt: "2024-01-15T10:30:00.000Z"
 *                 - _id: "64f1a2b3c4d5e6f7a8b9c0d2"
 *                   egpEmail: "builder@egp.gov.bd"
 *                   egpLoginKey: "encryptedLoginKey456"
 *                   companyName: "XYZ Builders Ltd"
 *                   user: "builder@example.com"
 *                   isUpToDate: true
 *                   bankName: "Janata Bank"
 *                   companyAddress: "456 Banani, Dhaka"
 *                   proprietorName: "Jane Smith"
 *                   nid: "0987654321"
 *                   departmentLicenses: {}
 *                   bankDetails: []
 *                   createdAt: "2024-02-20T14:00:00.000Z"
 *                   updatedAt: "2024-02-20T14:00:00.000Z"
 *               count: 2
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/companyMigration/user:
 *   get:
 *     summary: Get user's company migrations
 *     description: Retrieve company migration requests for the authenticated user
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User company migrations retrieved successfully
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
 *                     $ref: '#/components/schemas/CompanyMigration'
 *                 count:
 *                   type: integer
 *                   example: 1
 *             example:
 *               success: true
 *               data:
 *                 - _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                   egpEmail: "contractor@egp.gov.bd"
 *                   egpLoginKey: "encryptedLoginKey123"
 *                   companyName: "ABC Construction Ltd"
 *                   user: "user@example.com"
 *                   isUpToDate: false
 *                   bankName: "Sonali Bank"
 *                   companyAddress: "123 Gulshan, Dhaka"
 *                   proprietorName: "John Doe"
 *                   departmentLicenses:
 *                     roads: "road_license.pdf"
 *                   bankDetails:
 *                     - bankAccountName: "Sonali Bank"
 *                       bankAccountNumber: "1234567890"
 *                       holderName: "ABC Construction Ltd"
 *                   createdAt: "2024-01-15T10:30:00.000Z"
 *                   updatedAt: "2024-01-15T10:30:00.000Z"
 *               count: 1
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/companyMigration/create-companyMigration:
 *   post:
 *     summary: Create company migration request
 *     description: Create a new company migration request (requires authentication)
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - egpEmail
 *               - egpLoginKey
 *               - companyName
 *               - user
 *             properties:
 *               egpEmail:
 *                 type: string
 *                 example: "contractor@egp.gov.bd"
 *               egpLoginKey:
 *                 type: string
 *                 example: "encryptedLoginKey123"
 *               companyName:
 *                 type: string
 *                 example: "ABC Construction Ltd"
 *               user:
 *                 type: string
 *                 example: "user@example.com"
 *               isUpToDate:
 *                 type: boolean
 *                 example: false
 *               bankName:
 *                 type: string
 *                 example: "Sonali Bank"
 *               bankAddress:
 *                 type: string
 *                 example: "Dhaka Main Branch"
 *               companyAddress:
 *                 type: string
 *                 example: "123 Gulshan, Dhaka"
 *               proprietorName:
 *                 type: string
 *                 example: "John Doe"
 *               nid:
 *                 type: string
 *                 example: "1234567890"
 *               trade:
 *                 type: string
 *                 example: "trade_cert.pdf"
 *               tin:
 *                 type: string
 *                 example: "tin_cert.pdf"
 *               vat:
 *                 type: string
 *                 example: "vat_cert.pdf"
 *               departmentLicenses:
 *                 type: object
 *                 additionalProperties:
 *                   type: string
 *                 example:
 *                   roads: "road_license.pdf"
 *                   bridges: "bridge_license.pdf"
 *               bankDetails:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     bankAccountName:
 *                       type: string
 *                     bankAccountNumber:
 *                       type: string
 *                     holderName:
 *                       type: string
 *     responses:
 *       201:
 *         description: Company migration created successfully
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
 *         description: Validation error or duplicate entry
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
 *                   example: "Company migration with this EGP email already exists"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/companyMigration/{id}:
 *   get:
 *     summary: Get single company migration
 *     description: Retrieve a specific company migration by ID
 *     tags: [Company]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Company migration ID
 *     responses:
 *       200:
 *         description: Company migration retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/CompanyMigration'
 *             example:
 *               success: true
 *               data:
 *                 _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                 egpEmail: "contractor@egp.gov.bd"
 *                 egpLoginKey: "encryptedLoginKey123"
 *                 companyName: "ABC Construction Ltd"
 *                 user: "user@example.com"
 *                 isUpToDate: false
 *                 bankName: "Sonali Bank"
 *                 bankAddress: "Dhaka Main Branch"
 *                 companyAddress: "123 Gulshan, Dhaka"
 *                 proprietorName: "John Doe"
 *                 nid: "1234567890"
 *                 trade: "trade_cert.pdf"
 *                 tin: "tin_cert.pdf"
 *                 vat: "vat_cert.pdf"
 *                 departmentLicenses:
 *                   roads: "road_license.pdf"
 *                   bridges: "bridge_license.pdf"
 *                 bankDetails:
 *                   - bankAccountName: "Sonali Bank"
 *                     bankAccountNumber: "1234567890"
 *                     holderName: "ABC Construction Ltd"
 *                 createdAt: "2024-01-15T10:30:00.000Z"
 *                 updatedAt: "2024-01-15T10:30:00.000Z"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   put:
 *     summary: Update company migration
 *     description: Update a company migration request (requires authentication)
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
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
 *             properties:
 *               companyName:
 *                 type: string
 *                 example: "ABC Construction Ltd Updated"
 *               bankName:
 *                 type: string
 *                 example: "Dutch-Bangla Bank"
 *               companyAddress:
 *                 type: string
 *                 example: "789 Dhanmondi, Dhaka"
 *               isUpToDate:
 *                 type: boolean
 *                 example: true
 *               departmentLicenses:
 *                 type: object
 *                 additionalProperties:
 *                   type: string
 *               bankDetails:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     bankAccountName:
 *                       type: string
 *                     bankAccountNumber:
 *                       type: string
 *                     holderName:
 *                       type: string
 *     responses:
 *       200:
 *         description: Company migration updated successfully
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
 *                   example: "Company migration updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/CompanyMigration'
 *             example:
 *               success: true
 *               message: "Company migration updated successfully"
 *               data:
 *                 _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                 egpEmail: "contractor@egp.gov.bd"
 *                 egpLoginKey: "encryptedLoginKey123"
 *                 companyName: "ABC Construction Ltd Updated"
 *                 user: "user@example.com"
 *                 isUpToDate: true
 *                 bankName: "Dutch-Bangla Bank"
 *                 companyAddress: "789 Dhanmondi, Dhaka"
 *                 departmentLicenses:
 *                   roads: "road_license.pdf"
 *                 bankDetails:
 *                   - bankAccountName: "Dutch-Bangla Bank"
 *                     bankAccountNumber: "9876543210"
 *                     holderName: "ABC Construction Ltd Updated"
 *                 createdAt: "2024-01-15T10:30:00.000Z"
 *                 updatedAt: "2024-03-10T12:00:00.000Z"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   patch:
 *     summary: Partially update company migration
 *     description: Partially update a company migration request (requires authentication)
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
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
 *             properties:
 *               isUpToDate:
 *                 type: boolean
 *                 example: true
 *               bankName:
 *                 type: string
 *                 example: "Dutch-Bangla Bank"
 *               companyAddress:
 *                 type: string
 *                 example: "789 Dhanmondi, Dhaka"
 *     responses:
 *       200:
 *         description: Company migration updated successfully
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
 *                   example: "Company migration updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/CompanyMigration'
 *             example:
 *               success: true
 *               message: "Company migration updated successfully"
 *               data:
 *                 _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                 egpEmail: "contractor@egp.gov.bd"
 *                 egpLoginKey: "encryptedLoginKey123"
 *                 companyName: "ABC Construction Ltd"
 *                 user: "user@example.com"
 *                 isUpToDate: true
 *                 bankName: "Dutch-Bangla Bank"
 *                 companyAddress: "789 Dhanmondi, Dhaka"
 *                 createdAt: "2024-01-15T10:30:00.000Z"
 *                 updatedAt: "2024-03-10T12:00:00.000Z"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   delete:
 *     summary: Delete company migration
 *     description: Delete a company migration request
 *     tags: [Company]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Company migration deleted successfully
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
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CompanyMigration:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64f1a2b3c4d5e6f7a8b9c0d1"
 *         egpEmail:
 *           type: string
 *           example: "contractor@egp.gov.bd"
 *         egpLoginKey:
 *           type: string
 *           example: "encryptedLoginKey123"
 *         companyName:
 *           type: string
 *           example: "ABC Construction Ltd"
 *         user:
 *           type: string
 *           example: "user@example.com"
 *         isUpToDate:
 *           type: boolean
 *           example: false
 *         bankName:
 *           type: string
 *           example: "Sonali Bank"
 *         bankAddress:
 *           type: string
 *           example: "Dhaka Main Branch"
 *         folderFile:
 *           type: string
 *           example: "folder_abc"
 *         autho:
 *           type: string
 *           example: "authorization_doc.pdf"
 *         nid:
 *           type: string
 *           example: "1234567890"
 *         trade:
 *           type: string
 *           example: "trade_cert.pdf"
 *         tin:
 *           type: string
 *           example: "tin_cert.pdf"
 *         tinReturnCertificate:
 *           type: string
 *           example: "tin_return.pdf"
 *         vat:
 *           type: string
 *           example: "vat_cert.pdf"
 *         vatReturnCertificate:
 *           type: string
 *           example: "vat_return.pdf"
 *         other1:
 *           type: string
 *           example: "other_doc1.pdf"
 *         other2:
 *           type: string
 *           example: "other_doc2.pdf"
 *         departmentLicenses:
 *           type: object
 *           additionalProperties:
 *             type: string
 *           example:
 *             roads: "road_license.pdf"
 *             bridges: "bridge_license.pdf"
 *         experienceCertificates:
 *           type: object
 *           additionalProperties:
 *             type: string
 *           example:
 *             roadWork: "road_exp_cert.pdf"
 *         companyAddress:
 *           type: string
 *           example: "123 Gulshan, Dhaka"
 *         updateAuditReportFileName:
 *           type: string
 *           example: "audit_report_2024.pdf"
 *         ltmDistrict:
 *           type: string
 *           example: "Dhaka"
 *         proprietorName:
 *           type: string
 *           example: "John Doe"
 *         bankDetails:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               bankAccountName:
 *                 type: string
 *                 example: "Sonali Bank"
 *               bankAccountNumber:
 *                 type: string
 *                 example: "1234567890"
 *               holderName:
 *                 type: string
 *                 example: "ABC Construction Ltd"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2024-01-15T10:30:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: "2024-01-15T10:30:00.000Z"
 */

const express = require("express");
const {
  createCompanyMigration,
  getAlCompanyMigrations,
  getSingleCompanyMigration,
  deleteCompanyMigration,
  updateCompanyMigration,
  getUsersCompanyMigrations,
} = require("../../controllers/companyMigration.controller");
const { authenticate } = require("../../middleware/auth");
const router = express.Router();

router.route("/").get(getAlCompanyMigrations);
router.route("/user").get(authenticate, getUsersCompanyMigrations);
router.route("/create-companyMigration").post(authenticate, createCompanyMigration);
router.route("/:id").get(getSingleCompanyMigration);
router.route("/:id").put(authenticate, updateCompanyMigration);
router.route("/:id").patch(authenticate, updateCompanyMigration);
router.route("/:id").delete(deleteCompanyMigration);

module.exports = router;
