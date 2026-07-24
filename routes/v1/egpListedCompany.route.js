/**
 * @swagger
 * /api/v1/egp-listed-company:
 *   get:
 *     summary: Get all EGP listed companies
 *     description: Retrieve a list of all companies listed in EGP system
 *     tags: [EGP Company]
 *     parameters:
 *       - in: query
 *         name: searchTerm
 *         schema:
 *           type: string
 *         description: Search by EGP email or company name
 *     responses:
 *       200:
 *         description: EGP listed companies retrieved successfully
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
 *                     $ref: '#/components/schemas/EgpListedCompany'
 *                 count:
 *                   type: integer
 *                   example: 25
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/egp-listed-company/create-egp-listed-company:
 *   post:
 *     summary: Create EGP listed company
 *     description: Add a new company to the EGP listing. LGED license is required in departmentLicenses.
 *     tags: [EGP Company]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - egpEmail
 *             properties:
 *               egpEmail:
 *                 type: string
 *                 example: "abc@egp.gov.bd"
 *               companyName:
 *                 type: string
 *                 example: "ABC Construction Ltd"
 *               companyAddress:
 *                 type: string
 *                 example: "123 Gulshan, Dhaka"
 *               egpLoginKey:
 *                 type: string
 *                 example: "encrypted-key"
 *               bankName:
 *                 type: string
 *                 example: "Sonali Bank"
 *               bankAddress:
 *                 type: string
 *                 example: "Dhaka Main Branch"
 *               departmentLicenses:
 *                 type: object
 *                 additionalProperties:
 *                   type: string
 *                 example:
 *                   LGED: "LGED-LIC-001"
 *               equipment:
 *                 type: string
 *                 example: "Excavator, Crane"
 *               manpower:
 *                 type: string
 *                 example: "50"
 *     responses:
 *       201:
 *         description: EGP listed company created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Validation error or LGED license missing
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/egp-listed-company/check-egpEmail-exist:
 *   get:
 *     summary: Check if EGP email exists
 *     description: Verify if an EGP email is already registered in the system
 *     tags: [EGP Company]
 *     parameters:
 *       - in: query
 *         name: egpEmail
 *         required: true
 *         schema:
 *           type: string
 *         description: EGP email address to check
 *     responses:
 *       200:
 *         description: Email existence check completed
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
 *                   example: "Found Egp Email"
 *                 data:
 *                   $ref: '#/components/schemas/EgpListedCompany'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/egp-listed-company/get-by-mail:
 *   get:
 *     summary: Get company by EGP email
 *     description: Retrieve company details using EGP email address
 *     tags: [EGP Company]
 *     parameters:
 *       - in: query
 *         name: mail
 *         required: true
 *         schema:
 *           type: string
 *         description: EGP email address
 *     responses:
 *       200:
 *         description: Company retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/EgpListedCompany'
 *                 message:
 *                   type: string
 *                   example: "successfully Get Data"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/egp-listed-company/{id}:
 *   get:
 *     summary: Get EGP listed company by ID
 *     description: Retrieve a specific EGP listed company by MongoDB ObjectId
 *     tags: [EGP Company]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Company retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/EgpListedCompany'
 *                 message:
 *                   type: string
 *                   example: "successfully Get Data"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   put:
 *     summary: Update EGP listed company
 *     description: Update company details by ID
 *     tags: [EGP Company]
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
 *               companyAddress:
 *                 type: string
 *                 example: "789 Dhanmondi, Dhaka"
 *               bankName:
 *                 type: string
 *                 example: "Dutch-Bangla Bank"
 *               equipment:
 *                 type: string
 *                 example: "Excavator, Crane, Bulldozer"
 *               manpower:
 *                 type: string
 *                 example: "75"
 *               departmentLicenses:
 *                 type: object
 *                 additionalProperties:
 *                   type: string
 *     responses:
 *       201:
 *         description: Company updated successfully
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
 *   delete:
 *     summary: Delete EGP listed company
 *     description: Remove a company from EGP listing by ID
 *     tags: [EGP Company]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Company deleted successfully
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
const {
  getAllEgpListedCompanies,
  createEgpListedCompany,
  getSingleEgpListedCompany,
  updateEgpListedCompany,
  deleteEgpListedCompany,
  ifEgpEmailExist,
  getSingleEgpListedCompanyByEgpMail,
} = require("../../controllers/egpListedCompany.controller");

const router = express.Router();
router.route("/").get(getAllEgpListedCompanies);
router.route("/create-egp-listed-company").post(createEgpListedCompany);
router.route("/check-egpEmail-exist").get(ifEgpEmailExist);
router.route("/get-by-mail").get(getSingleEgpListedCompanyByEgpMail);
router.route("/:id").get(getSingleEgpListedCompany);
router.route("/:id").put(updateEgpListedCompany);
router.route("/:id").delete(deleteEgpListedCompany);

module.exports = router;
