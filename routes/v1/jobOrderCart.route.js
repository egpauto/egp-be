/**
 * @swagger
 * /api/v1/jobOrder-cart/user:
 *   get:
 *     summary: Get user's cart items
 *     description: Retrieve all job order cart items for the authenticated user
 *     tags: [Job Order Cart]
 *     parameters:
 *       - in: query
 *         name: user
 *         required: true
 *         schema:
 *           type: string
 *         description: User email to get cart items for
 *     responses:
 *       200:
 *         description: User cart items retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "6627c1f8e4b0a1d4c8e9f321"
 *                       userMail:
 *                         type: string
 *                         example: "user@example.com"
 *                       egpMail:
 *                         type: string
 *                         example: "egp@company.com"
 *                       tenderId:
 *                         type: string
 *                         example: "TND-2024-001"
 *                       SLOfCredit:
 *                         type: string
 *                         example: "SL-98765"
 *                       liquidAssetsTenderAmount:
 *                         type: number
 *                         example: 500000
 *                       bankName:
 *                         type: string
 *                         example: "Dutch-Bangla Bank"
 *                       other1Map:
 *                         type: string
 *                         example: "no"
 *                       other2Map:
 *                         type: string
 *                         example: ""
 *                       serviceId:
 *                         type: string
 *                         example: "6627c1f8e4b0a1d4c8e9f456"
 *                       serviceName:
 *                         type: string
 *                         example: "Tender Document Preparation"
 *                       servicePrice:
 *                         type: string
 *                         example: "5000"
 *                       isUpToDate:
 *                         type: boolean
 *                         example: false
 *                       status:
 *                         type: string
 *                         example: "waiting"
 *                       jobId:
 *                         type: string
 *                         example: "1024"
 *                       equipment:
 *                         type: string
 *                         example: "Excavator, Crane"
 *                       manpower:
 *                         type: string
 *                         example: "15 workers"
 *                       activityDate1:
 *                         type: number
 *                         example: 1717200000000
 *                       activityDate2:
 *                         type: number
 *                         example: 1719792000000
 *                       file:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           fileName:
 *                             type: string
 *                             example: "tender_document.pdf"
 *                           mimeType:
 *                             type: string
 *                             example: "application/pdf"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 totalPrice:
 *                   type: number
 *                   example: 15000
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9f321"
 *                   userMail: "user@example.com"
 *                   egpMail: "egp@company.com"
 *                   tenderId: "TND-2024-001"
 *                   SLOfCredit: "SL-98765"
 *                   liquidAssetsTenderAmount: 500000
 *                   bankName: "Dutch-Bangla Bank"
 *                   other1Map: "no"
 *                   other2Map: ""
 *                   serviceId: "6627c1f8e4b0a1d4c8e9f456"
 *                   serviceName: "Tender Document Preparation"
 *                   servicePrice: "5000"
 *                   isUpToDate: false
 *                   status: "waiting"
 *                   jobId: "1024"
 *                   equipment: "Excavator, Crane"
 *                   manpower: "15 workers"
 *                   activityDate1: 1717200000000
 *                   activityDate2: 1719792000000
 *                   file:
 *                     fileName: "tender_document.pdf"
 *                     mimeType: "application/pdf"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *                 - _id: "6627c1f8e4b0a1d4c8e9f322"
 *                   userMail: "user@example.com"
 *                   egpMail: "egp2@company.com"
 *                   tenderId: "TND-2024-002"
 *                   serviceId: "6627c1f8e4b0a1d4c8e9f457"
 *                   serviceName: "Bid Submission"
 *                   servicePrice: "7000"
 *                   status: "waiting"
 *                   jobId: "1025"
 *                   createdAt: "2024-06-01T11:00:00.000Z"
 *                   updatedAt: "2024-06-01T11:00:00.000Z"
 *               count: 3
 *               totalPrice: 15000
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder-cart/create-jobOrderCart:
 *   post:
 *     summary: Add item to cart with file
 *     description: Create a new job order cart item with optional file upload
 *     tags: [Job Order Cart]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: File to upload (optional)
 *               tenderId:
 *                 type: string
 *                 example: "TND-2024-001"
 *               serviceId:
 *                 type: string
 *                 example: "507f1f77bcf86cd799439011"
 *               userId:
 *                 type: string
 *                 example: "1001"
 *     responses:
 *       201:
 *         description: Cart item created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "6627c1f8e4b0a1d4c8e9f321"
 *                     userMail:
 *                       type: string
 *                       example: "user@example.com"
 *                     egpMail:
 *                       type: string
 *                       example: "egp@company.com"
 *                     tenderId:
 *                       type: string
 *                       example: "TND-2024-001"
 *                     serviceId:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439011"
 *                     serviceName:
 *                       type: string
 *                       example: "Tender Document Preparation"
 *                     servicePrice:
 *                       type: string
 *                       example: "5000"
 *                     status:
 *                       type: string
 *                       example: "waiting"
 *                     jobId:
 *                       type: string
 *                       example: "1024"
 *                     file:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         fileName:
 *                           type: string
 *                           example: "tender_document.pdf"
 *                         mimeType:
 *                           type: string
 *                           example: "application/pdf"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T10:30:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T10:30:00.000Z"
 *                 message:
 *                   type: string
 *                   example: "Cart item created successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f321"
 *                 userMail: "user@example.com"
 *                 egpMail: "egp@company.com"
 *                 tenderId: "TND-2024-001"
 *                 serviceId: "507f1f77bcf86cd799439011"
 *                 serviceName: "Tender Document Preparation"
 *                 servicePrice: "5000"
 *                 status: "waiting"
 *                 jobId: "1024"
 *                 file:
 *                   fileName: "tender_document.pdf"
 *                   mimeType: "application/pdf"
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Cart item created successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder-cart/create-multiple-jobOrderCart:
 *   post:
 *     summary: Add multiple items to cart
 *     description: Bulk create job order cart items
 *     tags: [Job Order Cart]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cartItems:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     tenderId:
 *                       type: string
 *                       example: "TND-2024-001"
 *                     serviceId:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439011"
 *                     userId:
 *                       type: string
 *                       example: "1001"
 *     responses:
 *       201:
 *         description: Multiple cart items created successfully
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
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "6627c1f8e4b0a1d4c8e9f321"
 *                       userMail:
 *                         type: string
 *                         example: "user@example.com"
 *                       egpMail:
 *                         type: string
 *                         example: "egp@company.com"
 *                       tenderId:
 *                         type: string
 *                         example: "TND-2024-001"
 *                       serviceId:
 *                         type: string
 *                         example: "507f1f77bcf86cd799439011"
 *                       serviceName:
 *                         type: string
 *                         example: "Tender Document Preparation"
 *                       servicePrice:
 *                         type: string
 *                         example: "5000"
 *                       status:
 *                         type: string
 *                         example: "waiting"
 *                       jobId:
 *                         type: string
 *                         example: "1024"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                 message:
 *                   type: string
 *                   example: "Cart items created successfully"
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9f321"
 *                   userMail: "user@example.com"
 *                   egpMail: "egp@company.com"
 *                   tenderId: "TND-2024-001"
 *                   serviceId: "507f1f77bcf86cd799439011"
 *                   serviceName: "Tender Document Preparation"
 *                   servicePrice: "5000"
 *                   status: "waiting"
 *                   jobId: "1024"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *                 - _id: "6627c1f8e4b0a1d4c8e9f322"
 *                   userMail: "user@example.com"
 *                   egpMail: "egp2@company.com"
 *                   tenderId: "TND-2024-002"
 *                   serviceId: "507f1f77bcf86cd799439012"
 *                   serviceName: "Bid Submission"
 *                   servicePrice: "7000"
 *                   status: "waiting"
 *                   jobId: "1025"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Cart items created successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder-cart/jobOrderCart/{id}/file:
 *   get:
 *     summary: Get cart item file
 *     description: Retrieve the uploaded file for a specific cart item
 *     tags: [Job Order Cart]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Cart item ID
 *     responses:
 *       200:
 *         description: File retrieved successfully
 *         content:
 *           application/octet-stream:
 *             schema:
 *              type: string
 *              format: binary
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder-cart/{id}:
 *   delete:
 *     summary: Remove item from cart
 *     description: Delete a specific job order cart item by ID
 *     tags: [Job Order Cart]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Cart item ID
 *     responses:
 *       200:
 *         description: Cart item removed successfully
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
 *                   example: "Cart item removed successfully"
 *             example:
 *               success: true
 *               message: "Cart item removed successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const { createJobOrderCart, getUserJobCart, deleteJobOrderCart, createMultipleJobOrderCart, getJobCartFile } = require("../../controllers/jobOrderCart.controller");
const upload = require("../../utils/upload");

const router = express.Router();

router.route("/user").get(getUserJobCart);
// router.route("/create-jobOrderCart").post(createJobOrderCart);+
router.route("/create-multiple-jobOrderCart").post(createMultipleJobOrderCart);
router.post("/create-jobOrderCart",upload.single("file"),  createJobOrderCart)
router.get("/jobOrderCart/:id/file", getJobCartFile);

router.route("/:id").delete(deleteJobOrderCart);



module.exports = router;