/**
 * @swagger
 * /api/v1/contract-information:
 *   get:
 *     summary: Get all contract information with filtering
 *     description: Retrieve contract information with optional filters for egpEmail, status, company, location, and search
 *     tags: [Contract Info]
 *     parameters:
 *       - in: query
 *         name: egpEmail
 *         schema:
 *           type: string
 *         description: EGP email to filter by (takes priority over companyId)
 *       - in: query
 *         name: searchTerm
 *         schema:
 *           type: string
 *         description: Search by tenderId, contractor name, organization, procuring entity, or description of works
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ongoing, completed]
 *         description: Filter by contract status (ongoing or completed)
 *       - in: query
 *         name: companyId
 *         schema:
 *           type: string
 *         description: Filter by specific company ID
 *       - in: query
 *         name: locationDistrict
 *         schema:
 *           type: string
 *         description: Filter by location district
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of results per page
 *     responses:
 *       200:
 *         description: Contract information retrieved successfully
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
 *                     $ref: '#/components/schemas/ContractInformation'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 5
 *                     totalRecords:
 *                       type: integer
 *                       example: 100
 *                     limit:
 *                       type: integer
 *                       example: 20
 *             example:
 *               success: true
 *               data:
 *                 - _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                   companyId: "64a1b2c3d4e5f6a7b8c9d0e1"
 *                   tenderId: "TEN-2024-001"
 *                   procurementType: "works"
 *                   procurementNature: "Construction"
 *                   organization: "Ministry of Public Works"
 *                   locationDistrict: "Dhaka"
 *                   procuringEntityName: "Public Works Department"
 *                   descriptionOfWorks: "Road construction from Point A to Point B"
 *                   estimatedCost: 5000000
 *                   contractValue: 4800000
 *                   revisedContractValue: 5200000
 *                   Name_Of_Contractor: "ABC Construction Ltd"
 *                   Status_Complite_ongoing: "ongoing"
 *                   contractSigningDate: "2024-03-15T00:00:00.000Z"
 *                   contractStartDate: "2024-04-01T00:00:00.000Z"
 *                   intendedCompletionDate: "2025-03-31T00:00:00.000Z"
 *                   createdAt: "2024-03-15T10:30:00.000Z"
 *                   updatedAt: "2024-03-15T10:30:00.000Z"
 *                 - _id: "64f1a2b3c4d5e6f7a8b9c0d2"
 *                   companyId: "64a1b2c3d4e5f6a7b8c9d0e2"
 *                   tenderId: "TEN-2024-002"
 *                   procurementType: "goods"
 *                   organization: "Ministry of Health"
 *                   locationDistrict: "Chittagong"
 *                   procuringEntityName: "Health Department"
 *                   descriptionOfWorks: "Supply of medical equipment"
 *                   estimatedCost: 2000000
 *                   contractValue: 1900000
 *                   Name_Of_Contractor: "Medical Supplies Ltd"
 *                   Status_Complite_ongoing: "completed"
 *                   contractSigningDate: "2024-01-10T00:00:00.000Z"
 *                   contractStartDate: "2024-01-15T00:00:00.000Z"
 *                   intendedCompletionDate: "2024-06-30T00:00:00.000Z"
 *                   createdAt: "2024-01-10T09:00:00.000Z"
 *                   updatedAt: "2024-06-28T14:00:00.000Z"
 *               pagination:
 *                 currentPage: 1
 *                 totalPages: 5
 *                 totalRecords: 100
 *                 limit: 20
 *       400:
 *         description: Bad request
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
 *                   example: "Invalid query parameters"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/contract-information/create-contract-information:
 *   post:
 *     summary: Create contract information
 *     description: Add new contract information. Accepts an array of contract information objects. The sub_cat_name field can be obtained from the tender-categories API.
 *     tags: [Contract Info]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               properties:
 *                 sub_cat_name:
 *                   type: string
 *                   description: Sub category name from tender-categories API (backward compatibility)
 *                   example: "Road Construction"
 *                 selectedSubCategory:
 *                   type: string
 *                   description: Selected sub category name from dropdown (single - backward compatibility)
 *                   example: "Road Construction"
 *                 subCategoryValue:
 *                   type: string
 *                   description: User input value for the selected sub category (single - backward compatibility)
 *                   example: "LIC12345"
 *                 subCategories:
 *                   type: array
 *                   description: Multiple sub categories with values. Each item contains subCategory and value.
 *                   items:
 *                     type: object
 *                     properties:
 *                       subCategory:
 *                         type: string
 *                         example: "Road Construction"
 *                       value:
 *                         type: string
 *                         example: "LIC12345"
 *                   example:
 *                     - subCategory: "Road Construction"
 *                       value: "LIC12345"
 *                     - subCategory: "Bridge Construction"
 *                       value: "LIC67890"
 *                 tenderCategories:
 *                   type: array
 *                   description: Tender categories list. Each item contains subCategory and value.
 *                   items:
 *                     type: object
 *                     properties:
 *                       subCategory:
 *                         type: string
 *                         example: "Road Construction"
 *                       value:
 *                         type: string
 *                         example: "LIC12345"
 *                   example:
 *                     - subCategory: "Road Construction"
 *                       value: "LIC12345"
 *                     - subCategory: "Bridge Construction"
 *                       value: "LIC67890"
 *                 tenderId:
 *                   type: string
 *                 companyId:
 *                   type: string
 *                 revisedContractValue:
 *                   type: number
 *                 paymentAmount:
 *                   type: number
 *     responses:
 *       201:
 *         description: Contract information created successfully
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
 *                   example: "Contract information created successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ContractInformation'
 *             example:
 *               success: true
 *               message: "Contract information created successfully"
 *               data:
 *                 - _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                   companyId: "64a1b2c3d4e5f6a7b8c9d0e1"
 *                   tenderId: "TEN-2024-001"
 *                   procurementType: "works"
 *                   organization: "Ministry of Public Works"
 *                   locationDistrict: "Dhaka"
 *                   procuringEntityName: "Public Works Department"
 *                   descriptionOfWorks: "Road construction from Point A to Point B"
 *                   estimatedCost: 5000000
 *                   contractValue: 4800000
 *                   Name_Of_Contractor: "ABC Construction Ltd"
 *                   Status_Complite_ongoing: "ongoing"
 *                   tenderCategories:
 *                     - subCategory: "Road Construction"
 *                       value: "LIC12345"
 *                   createdAt: "2024-03-15T10:30:00.000Z"
 *                   updatedAt: "2024-03-15T10:30:00.000Z"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/contract-information/{id}:
 *   get:
 *     summary: Get contract information by ID
 *     description: Retrieve specific contract information
 *     tags: [Contract Info]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Contract information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ContractInformation'
 *             example:
 *               success: true
 *               data:
 *                 _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                 companyId: "64a1b2c3d4e5f6a7b8c9d0e1"
 *                 companyId_Tender: "64a1b2c3d4e5f6a7b8c9d0e1_TEN-2024-001"
 *                 tenderId: "TEN-2024-001"
 *                 procurementType: "works"
 *                 procurementNature: "Construction"
 *                 procurementMethod: "Open Tendering"
 *                 budgetType: "development"
 *                 ministry: "Ministry of Public Works"
 *                 organization: "Public Works Department"
 *                 division: "Dhaka"
 *                 locationDistrict: "Dhaka"
 *                 procuringEntityName: "PWD Dhaka Division"
 *                 PE_officialDesignation: "Executive Engineer"
 *                 PE_Address: "PWD Bhaban, Segunbagicha"
 *                 PE_City: "Dhaka"
 *                 PE_District: "Dhaka"
 *                 ProjectName: "Road Development Project"
 *                 packageNo: "PKG-2024-001"
 *                 descriptionOfWorks: "Road construction from Point A to Point B including bridge construction"
 *                 estimatedCost: 5000000
 *                 contractValue: 4800000
 *                 revisedContractValue: 5200000
 *                 Name_Of_Contractor: "ABC Construction Ltd"
 *                 Role_in_Contract: "1"
 *                 Status_Complite_ongoing: "ongoing"
 *                 contractSigningDate: "2024-03-15T00:00:00.000Z"
 *                 contractStartDate: "2024-04-01T00:00:00.000Z"
 *                 intendedCompletionDate: "2025-03-31T00:00:00.000Z"
 *                 paymentAmount: 1500000
 *                 jvShare: 100
 *                 RemainingWorks: 60
 *                 WorksInHand: 40
 *                 tenderCategories:
 *                   - subCategory: "Road Construction"
 *                     value: "LIC12345"
 *                   - subCategory: "Bridge Construction"
 *                     value: "LIC67890"
 *                 createdAt: "2024-03-15T10:30:00.000Z"
 *                 updatedAt: "2024-06-20T08:00:00.000Z"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/contract-information/{id}:
 *   patch:
 *     summary: Update contract information by ID
 *     description: Update specific contract information. You can update sub_cat_name by selecting from tender-categories dropdown.
 *     tags: [Contract Info]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID (format - tenderId_companyId) or MongoDB _id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sub_cat_name:
 *                 type: string
 *                 description: Sub category name from tender-categories API dropdown (backward compatibility)
 *                 example: "Road Construction"
 *               selectedSubCategory:
 *                 type: string
 *                 description: Selected sub category name from dropdown (single - backward compatibility)
 *                 example: "Road Construction"
 *               subCategoryValue:
 *                 type: string
 *                 description: User input value for the selected sub category (single - backward compatibility)
 *                 example: "LIC12345"
 *               subCategories:
 *                 type: array
 *                 description: Multiple sub categories with values. Each item contains subCategory and value.
 *                 items:
 *                   type: object
 *                   properties:
 *                     subCategory:
 *                       type: string
 *                       example: "Road Construction"
 *                     value:
 *                       type: string
 *                       example: "LIC12345"
 *                 example:
 *                   - subCategory: "Road Construction"
 *                     value: "LIC12345"
 *                   - subCategory: "Bridge Construction"
 *                     value: "LIC67890"
 *               tenderCategories:
 *                 type: array
 *                 description: Tender categories list. Each item contains subCategory and value.
 *                 items:
 *                   type: object
 *                   properties:
 *                     subCategory:
 *                       type: string
 *                       example: "Road Construction"
 *                     value:
 *                       type: string
 *                       example: "LIC12345"
 *                 example:
 *                   - subCategory: "Road Construction"
 *                     value: "LIC12345"
 *                   - subCategory: "Bridge Construction"
 *                     value: "LIC67890"
 *               nYear:
 *                 type: string
 *                 description: Year value to update
 *               revisedContractValue:
 *                 type: number
 *               paymentAmount:
 *                 type: number
 *     responses:
 *       200:
 *         description: Contract information updated successfully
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
 *                   example: "Contract information updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/ContractInformation'
 *             example:
 *               success: true
 *               message: "Contract information updated successfully"
 *               data:
 *                 _id: "64f1a2b3c4d5e6f7a8b9c0d1"
 *                 companyId: "64a1b2c3d4e5f6a7b8c9d0e1"
 *                 tenderId: "TEN-2024-001"
 *                 procurementType: "works"
 *                 organization: "Ministry of Public Works"
 *                 locationDistrict: "Dhaka"
 *                 descriptionOfWorks: "Road construction from Point A to Point B"
 *                 revisedContractValue: 5500000
 *                 paymentAmount: 2500000
 *                 Status_Complite_ongoing: "ongoing"
 *                 tenderCategories:
 *                   - subCategory: "Road Construction"
 *                     value: "LIC12345"
 *                   - subCategory: "Bridge Construction"
 *                     value: "LIC67890"
 *                 createdAt: "2024-03-15T10:30:00.000Z"
 *                 updatedAt: "2024-07-01T12:00:00.000Z"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/contract-information/{id}:
 *   delete:
 *     summary: Delete contract information by ID
 *     description: Delete specific contract information
 *     tags: [Contract Info]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID (format - tenderId_companyId) or MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Contract information deleted successfully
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
 *                   example: "Contract information deleted successfully"
 *             example:
 *               success: true
 *               message: "Contract information deleted successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     ContractInformation:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64f1a2b3c4d5e6f7a8b9c0d1"
 *         companyId:
 *           type: string
 *           example: "64a1b2c3d4e5f6a7b8c9d0e1"
 *         companyId_Tender:
 *           type: string
 *           example: "64a1b2c3d4e5f6a7b8c9d0e1_TEN-2024-001"
 *         tenderId:
 *           type: string
 *           example: "TEN-2024-001"
 *         procurementType:
 *           type: string
 *           enum: [works, goods]
 *           example: "works"
 *         procurementNature:
 *           type: string
 *           example: "Construction"
 *         procurementMethod:
 *           type: string
 *           example: "Open Tendering"
 *         appId:
 *           type: string
 *           example: "APP-2024-001"
 *         budgetType:
 *           type: string
 *           enum: [revenue, development]
 *           example: "development"
 *         development_partner:
 *           type: string
 *           example: "World Bank"
 *         uniqueId:
 *           type: string
 *           example: "UNQ-2024-001"
 *         ministry:
 *           type: string
 *           example: "Ministry of Public Works"
 *         organization:
 *           type: string
 *           example: "Public Works Department"
 *         division:
 *           type: string
 *           example: "Dhaka"
 *         locationDistrict:
 *           type: string
 *           example: "Dhaka"
 *         LtmLicenseNameCode:
 *           type: string
 *           example: "LTM-RD-001"
 *         procuringEntityName:
 *           type: string
 *           example: "PWD Dhaka Division"
 *         PE_officialDesignation:
 *           type: string
 *           example: "Executive Engineer"
 *         PE_Address:
 *           type: string
 *           example: "PWD Bhaban, Segunbagicha"
 *         PE_City:
 *           type: string
 *           example: "Dhaka"
 *         PE_Thana:
 *           type: string
 *           example: "Ramna"
 *         PE_District:
 *           type: string
 *           example: "Dhaka"
 *         ProjectName:
 *           type: string
 *           example: "Road Development Project"
 *         sourceOfFunds:
 *           type: string
 *           example: "GOB"
 *         packageNo:
 *           type: string
 *           example: "PKG-2024-001"
 *         selectedTenderCategory:
 *           type: string
 *           example: "Civil Works"
 *         tender_subCategories:
 *           type: string
 *           example: "Road Construction"
 *         tenderCategories:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               subCategory:
 *                 type: string
 *                 example: "Road Construction"
 *               value:
 *                 type: string
 *                 example: "LIC12345"
 *         identificationOfLot:
 *           type: string
 *           example: "LOT-1"
 *         descriptionOfWorks:
 *           type: string
 *           example: "Road construction from Point A to Point B"
 *         publicationDateTime:
 *           type: string
 *           format: date-time
 *           example: "2024-02-01T00:00:00.000Z"
 *         openingDateTime:
 *           type: string
 *           format: date-time
 *           example: "2024-02-15T00:00:00.000Z"
 *         estimatedCost:
 *           type: number
 *           example: 5000000
 *         jvca:
 *           type: string
 *           example: "N/A"
 *         ProjectCode:
 *           type: string
 *           example: "PROJ-2024-001"
 *         TentativeStartDate:
 *           type: string
 *           format: date-time
 *           example: "2024-04-01T00:00:00.000Z"
 *         TentativeCompletionDate:
 *           type: string
 *           format: date-time
 *           example: "2025-03-31T00:00:00.000Z"
 *         noaIssueDate:
 *           type: string
 *           format: date-time
 *           example: "2024-03-10T00:00:00.000Z"
 *         contractSigningDate:
 *           type: string
 *           format: date-time
 *           example: "2024-03-15T00:00:00.000Z"
 *         commencementDate:
 *           type: string
 *           format: date-time
 *           example: "2024-03-20T00:00:00.000Z"
 *         contractStartDate:
 *           type: string
 *           format: date-time
 *           example: "2024-04-01T00:00:00.000Z"
 *         intendedCompletionDate:
 *           type: string
 *           format: date-time
 *           example: "2025-03-31T00:00:00.000Z"
 *         contractEndDate:
 *           type: string
 *           format: date-time
 *           example: "2025-03-31T00:00:00.000Z"
 *         contractPeriodExtendedUpTo:
 *           type: string
 *           format: date-time
 *           example: "2025-06-30T00:00:00.000Z"
 *         contractValue:
 *           type: number
 *           example: 4800000
 *         revisedContractValue:
 *           type: number
 *           example: 5200000
 *         financialYear:
 *           type: string
 *           example: "2023-2024"
 *         nYear:
 *           type: string
 *           example: "2024"
 *         Name_Of_Contractor:
 *           type: string
 *           example: "ABC Construction Ltd"
 *         Role_in_Contract:
 *           type: string
 *           enum: ["1", "2", "3"]
 *           description: "1 = Prime Contractor, 2 = Sub Contractor, 3 = Management"
 *           example: "1"
 *         Memo_Number_WCC:
 *           type: string
 *           example: "MEMO-2024-001"
 *         Memo_Date_WCC:
 *           type: string
 *           format: date-time
 *           example: "2024-05-01T00:00:00.000Z"
 *         Bill_Payment_Date:
 *           type: string
 *           format: date-time
 *           example: "2024-06-01T00:00:00.000Z"
 *         paymentAmount:
 *           type: number
 *           example: 1500000
 *         jvShare:
 *           type: number
 *           example: 100
 *         actualPaymentJvShare:
 *           type: number
 *           example: 1500000
 *         Status_Complite_ongoing:
 *           type: string
 *           enum: [ongoing, completed]
 *           example: "ongoing"
 *         workCompletationCertificateFileName:
 *           type: string
 *           example: "work_completion_cert.pdf"
 *         paymentCertificateFileName:
 *           type: string
 *           example: "payment_cert.pdf"
 *         RemainingWorks:
 *           type: number
 *           example: 60
 *         WorksInHand:
 *           type: number
 *           example: 40
 *         WorksInHandPerNYear:
 *           type: number
 *           example: 40
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2024-03-15T10:30:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: "2024-06-20T08:00:00.000Z"
 */

const express = require("express");
const { createContractInfo, getAllContractInfo, getSingleContractInfo, updateContractInfo, deleteContractInfo } = require("../../controllers/contractInfo.controller");



const router = express.Router();

router.route("/").get(getAllContractInfo);
router.route("/create-contract-information").post(createContractInfo);
router.route("/:id")
    .get(getSingleContractInfo)
    .patch(updateContractInfo)
    .delete(deleteContractInfo);

module.exports = router;
