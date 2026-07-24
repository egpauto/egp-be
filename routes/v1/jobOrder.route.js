/**
 * @swagger
 * /api/v1/jobOrder:
 *   get:
 *     summary: Get all job orders
 *     description: Retrieve a list of all job orders
 *     tags: [Job Order]
 *     responses:
 *       200:
 *         description: Job orders retrieved successfully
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
 *                         example: "6627c1f8e4b0a1d4c8e9f123"
 *                       jobOrders:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             userMail:
 *                               type: string
 *                               example: "user@example.com"
 *                             egpMail:
 *                               type: string
 *                               example: "egp@company.com"
 *                             tenderId:
 *                               type: string
 *                               example: "TND-2024-001"
 *                             SLOfCredit:
 *                               type: string
 *                               example: "SL-98765"
 *                             liquidAssetsTenderAmount:
 *                               type: string
 *                               example: "500000"
 *                             bankName:
 *                               type: string
 *                               example: "Dutch-Bangla Bank"
 *                             other1Map:
 *                               type: string
 *                               example: "no"
 *                             other2Map:
 *                               type: string
 *                               example: ""
 *                             serviceId:
 *                               type: string
 *                               example: "6627c1f8e4b0a1d4c8e9f456"
 *                             serviceName:
 *                               type: string
 *                               example: "Tender Document Preparation"
 *                             servicePrice:
 *                               type: number
 *                               example: 5000
 *                             jobId:
 *                               type: number
 *                               example: 1024
 *                             orderId:
 *                               type: number
 *                               example: 5587
 *                             isUpToDate:
 *                               type: boolean
 *                               example: false
 *                             status:
 *                               type: string
 *                               example: "processing"
 *                             activityDate1:
 *                               type: number
 *                               example: 1717200000000
 *                             activityDate2:
 *                               type: number
 *                               example: 1719792000000
 *                       user:
 *                         type: string
 *                         example: "user@example.com"
 *                       totalPrice:
 *                         type: string
 *                         example: "5000"
 *                       orderId:
 *                         type: number
 *                         example: 5587
 *                       remainingBalance:
 *                         type: number
 *                         example: 45000
 *                       status:
 *                         type: string
 *                         example: "processing"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9f123"
 *                   jobOrders:
 *                     - userMail: "user@example.com"
 *                       egpMail: "egp@company.com"
 *                       tenderId: "TND-2024-001"
 *                       SLOfCredit: "SL-98765"
 *                       liquidAssetsTenderAmount: "500000"
 *                       bankName: "Dutch-Bangla Bank"
 *                       other1Map: "no"
 *                       other2Map: ""
 *                       serviceId: "6627c1f8e4b0a1d4c8e9f456"
 *                       serviceName: "Tender Document Preparation"
 *                       servicePrice: 5000
 *                       jobId: 1024
 *                       orderId: 5587
 *                       isUpToDate: false
 *                       status: "processing"
 *                       activityDate1: 1717200000000
 *                       activityDate2: 1719792000000
 *                   user: "user@example.com"
 *                   totalPrice: "5000"
 *                   orderId: 5587
 *                   remainingBalance: 45000
 *                   status: "processing"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/user:
 *   get:
 *     summary: Get user's job orders
 *     description: Retrieve paginated job orders for the authenticated user with search and filtering support
 *     tags: [Job Order]
 *     parameters:
 *       - in: query
 *         name: searchTerm
 *         schema:
 *           type: string
 *         description: Search term to filter job orders by egpMail, tenderId, bankName, or userMail
 *       - in: query
 *         name: user
 *         required: true
 *         schema:
 *           type: string
 *         description: User email to filter job orders
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           minimum: 1
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, processing, fulfilled, canceled, all]
 *         description: Filter job orders by status. Use "all" or omit to return all statuses.
 *     responses:
 *       200:
 *         description: User job orders retrieved successfully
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
 *                         example: "6627c1f8e4b0a1d4c8e9f123"
 *                       jobOrders:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             userMail:
 *                               type: string
 *                               example: "user@example.com"
 *                             egpMail:
 *                               type: string
 *                               example: "egp@company.com"
 *                             tenderId:
 *                               type: string
 *                               example: "TND-2024-001"
 *                             SLOfCredit:
 *                               type: string
 *                               example: "SL-98765"
 *                             liquidAssetsTenderAmount:
 *                               type: string
 *                               example: "500000"
 *                             bankName:
 *                               type: string
 *                               example: "Dutch-Bangla Bank"
 *                             other1Map:
 *                               type: string
 *                               example: "no"
 *                             other2Map:
 *                               type: string
 *                               example: ""
 *                             serviceId:
 *                               type: string
 *                               example: "6627c1f8e4b0a1d4c8e9f456"
 *                             serviceName:
 *                               type: string
 *                               example: "Tender Document Preparation"
 *                             servicePrice:
 *                               type: number
 *                               example: 5000
 *                             jobId:
 *                               type: number
 *                               example: 1024
 *                             orderId:
 *                               type: number
 *                               example: 5587
 *                             isUpToDate:
 *                               type: boolean
 *                               example: false
 *                             status:
 *                               type: string
 *                               example: "processing"
 *                             activityDate1:
 *                               type: number
 *                               example: 1717200000000
 *                             activityDate2:
 *                               type: number
 *                               example: 1719792000000
 *                       user:
 *                         type: string
 *                         example: "user@example.com"
 *                       totalPrice:
 *                         type: string
 *                         example: "5000"
 *                       orderId:
 *                         type: number
 *                         example: 5587
 *                       remainingBalance:
 *                         type: number
 *                         example: 45000
 *                       status:
 *                         type: string
 *                         example: "processing"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 5
 *                     totalCount:
 *                       type: integer
 *                       example: 87
 *                     limit:
 *                       type: integer
 *                       example: 20
 *                     hasNextPage:
 *                       type: boolean
 *                       example: true
 *                     hasPreviousPage:
 *                       type: boolean
 *                       example: false
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9f123"
 *                   jobOrders:
 *                     - userMail: "user@example.com"
 *                       egpMail: "egp@company.com"
 *                       tenderId: "TND-2024-001"
 *                       SLOfCredit: "SL-98765"
 *                       liquidAssetsTenderAmount: "500000"
 *                       bankName: "Dutch-Bangla Bank"
 *                       other1Map: "no"
 *                       other2Map: ""
 *                       serviceId: "6627c1f8e4b0a1d4c8e9f456"
 *                       serviceName: "Tender Document Preparation"
 *                       servicePrice: 5000
 *                       jobId: 1024
 *                       orderId: 5587
 *                       isUpToDate: false
 *                       status: "processing"
 *                       activityDate1: 1717200000000
 *                       activityDate2: 1719792000000
 *                   user: "user@example.com"
 *                   totalPrice: "5000"
 *                   orderId: 5587
 *                   remainingBalance: 45000
 *                   status: "processing"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *               pagination:
 *                 currentPage: 1
 *                 totalPages: 5
 *                 totalCount: 87
 *                 limit: 20
 *                 hasNextPage: true
 *                 hasPreviousPage: false
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/user/count:
 *   get:
 *     summary: Get user's job order count
 *     description: Get the total count of job orders for the authenticated user
 *     tags: [Job Order]
 *     parameters:
 *       - in: query
 *         name: user
 *         required: true
 *         schema:
 *           type: string
 *         description: User email to get job order count for
 *     responses:
 *       200:
 *         description: Job order count retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 87
 *             example:
 *               success: true
 *               count: 87
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/user/recent-order:
 *   get:
 *     summary: Get user's recent job orders
 *     description: Retrieve recent job orders for the authenticated user
 *     tags: [Job Order]
 *     parameters:
 *       - in: query
 *         name: user
 *         required: true
 *         schema:
 *           type: string
 *         description: User email to get recent orders for
 *     responses:
 *       200:
 *         description: Recent job orders retrieved successfully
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
 *                         example: "6627c1f8e4b0a1d4c8e9f123"
 *                       jobOrders:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             userMail:
 *                               type: string
 *                               example: "user@example.com"
 *                             egpMail:
 *                               type: string
 *                               example: "egp@company.com"
 *                             tenderId:
 *                               type: string
 *                               example: "TND-2024-001"
 *                             serviceId:
 *                               type: string
 *                               example: "6627c1f8e4b0a1d4c8e9f456"
 *                             serviceName:
 *                               type: string
 *                               example: "Tender Document Preparation"
 *                             servicePrice:
 *                               type: number
 *                               example: 5000
 *                             jobId:
 *                               type: number
 *                               example: 1024
 *                             orderId:
 *                               type: number
 *                               example: 5587
 *                             status:
 *                               type: string
 *                               example: "processing"
 *                       user:
 *                         type: string
 *                         example: "user@example.com"
 *                       totalPrice:
 *                         type: string
 *                         example: "5000"
 *                       orderId:
 *                         type: number
 *                         example: 5587
 *                       remainingBalance:
 *                         type: number
 *                         example: 45000
 *                       status:
 *                         type: string
 *                         example: "processing"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9f123"
 *                   jobOrders:
 *                     - userMail: "user@example.com"
 *                       egpMail: "egp@company.com"
 *                       tenderId: "TND-2024-001"
 *                       serviceId: "6627c1f8e4b0a1d4c8e9f456"
 *                       serviceName: "Tender Document Preparation"
 *                       servicePrice: 5000
 *                       jobId: 1024
 *                       orderId: 5587
 *                       status: "processing"
 *                   user: "user@example.com"
 *                   totalPrice: "5000"
 *                   orderId: 5587
 *                   remainingBalance: 45000
 *                   status: "processing"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/user-egp-mail:
 *   get:
 *     summary: Get user's EGP emails
 *     description: Retrieve all EGP emails for the authenticated user
 *     tags: [Job Order]
 *     parameters:
 *       - in: query
 *         name: user
 *         required: true
 *         schema:
 *           type: string
 *         description: User email to get EGP mails for
 *     responses:
 *       200:
 *         description: EGP emails retrieved successfully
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
 *                     type: string
 *                   example: ["egp@company.com", "egp2@company.com", "contractor@firm.com"]
 *             example:
 *               success: true
 *               data: ["egp@company.com", "egp2@company.com", "contractor@firm.com"]
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/by-pass-report:
 *   get:
 *     summary: Get bypass report
 *     description: Retrieve bypass report data (requires authentication)
 *     tags: [Job Order]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bypass report retrieved successfully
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
 *                         example: "6627c1f8e4b0a1d4c8e9f789"
 *                       tenderId:
 *                         type: string
 *                         example: "TND-2024-001"
 *                       egpMail:
 *                         type: string
 *                         example: "egp@company.com"
 *                       status:
 *                         type: string
 *                         example: "fulfilled"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T10:30:00.000Z"
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9f789"
 *                   tenderId: "TND-2024-001"
 *                   egpMail: "egp@company.com"
 *                   status: "fulfilled"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *       401:
 *         description: Unauthorized - Authentication token is missing or invalid
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/ltm-license-sl:
 *   get:
 *     summary: Get LTM license SL
 *     description: Retrieve LTM license serial numbers
 *     tags: [Job Order]
 *     responses:
 *       200:
 *         description: LTM license SL retrieved successfully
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
 *                       SLOfCredit:
 *                         type: string
 *                         example: "SL-98765"
 *                       bankName:
 *                         type: string
 *                         example: "Dutch-Bangla Bank"
 *                       tenderId:
 *                         type: string
 *                         example: "TND-2024-001"
 *             example:
 *               success: true
 *               data:
 *                 - SLOfCredit: "SL-98765"
 *                   bankName: "Dutch-Bangla Bank"
 *                   tenderId: "TND-2024-001"
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/create-jobOrder:
 *   post:
 *     summary: Create a new job order
 *     description: Create a new job order entry
 *     tags: [Job Order]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user:
 *                 type: string
 *                 example: "user@example.com"
 *               totalPrice:
 *                 type: string
 *                 example: "5000"
 *               orderId:
 *                 type: number
 *                 example: 5587
 *               remainingBalance:
 *                 type: number
 *                 example: 45000
 *               jobOrders:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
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
 *                       example: "6627c1f8e4b0a1d4c8e9f456"
 *                     serviceName:
 *                       type: string
 *                       example: "Tender Document Preparation"
 *                     servicePrice:
 *                       type: number
 *                       example: 5000
 *                     status:
 *                       type: string
 *                       example: "pending"
 *     responses:
 *       201:
 *         description: Job order created successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f123"
 *                     user:
 *                       type: string
 *                       example: "user@example.com"
 *                     totalPrice:
 *                       type: string
 *                       example: "5000"
 *                     orderId:
 *                       type: number
 *                       example: 5587
 *                     remainingBalance:
 *                       type: number
 *                       example: 45000
 *                     status:
 *                       type: string
 *                       example: "processing"
 *                     jobOrders:
 *                       type: array
 *                       items:
 *                         type: object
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
 *                   example: "Job order created successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f123"
 *                 user: "user@example.com"
 *                 totalPrice: "5000"
 *                 orderId: 5587
 *                 remainingBalance: 45000
 *                 status: "processing"
 *                 jobOrders:
 *                   - userMail: "user@example.com"
 *                     egpMail: "egp@company.com"
 *                     tenderId: "TND-2024-001"
 *                     serviceId: "6627c1f8e4b0a1d4c8e9f456"
 *                     serviceName: "Tender Document Preparation"
 *                     servicePrice: 5000
 *                     status: "pending"
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Job order created successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/update-status:
 *   put:
 *     summary: Update job order status
 *     description: Update the status of a job order
 *     tags: [Job Order]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orderId:
 *                 type: string
 *                 example: "6627c1f8e4b0a1d4c8e9f123"
 *               status:
 *                 type: string
 *                 enum: [pending, processing, fulfilled, canceled]
 *                 example: "fulfilled"
 *     responses:
 *       200:
 *         description: Job order status updated successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f123"
 *                     user:
 *                       type: string
 *                       example: "user@example.com"
 *                     totalPrice:
 *                       type: string
 *                       example: "5000"
 *                     orderId:
 *                       type: number
 *                       example: 5587
 *                     status:
 *                       type: string
 *                       example: "fulfilled"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T12:00:00.000Z"
 *                 message:
 *                   type: string
 *                   example: "Job order status updated successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f123"
 *                 user: "user@example.com"
 *                 totalPrice: "5000"
 *                 orderId: 5587
 *                 status: "fulfilled"
 *                 updatedAt: "2024-06-01T12:00:00.000Z"
 *               message: "Job order status updated successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/jobOrder/{id}:
 *   get:
 *     summary: Get single job order
 *     description: Retrieve a specific job order by ID
 *     tags: [Job Order]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Job order ID
 *     responses:
 *       200:
 *         description: Job order retrieved successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f123"
 *                     jobOrders:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           userMail:
 *                             type: string
 *                             example: "user@example.com"
 *                           egpMail:
 *                             type: string
 *                             example: "egp@company.com"
 *                           tenderId:
 *                             type: string
 *                             example: "TND-2024-001"
 *                           SLOfCredit:
 *                             type: string
 *                             example: "SL-98765"
 *                           liquidAssetsTenderAmount:
 *                             type: string
 *                             example: "500000"
 *                           bankName:
 *                             type: string
 *                             example: "Dutch-Bangla Bank"
 *                           other1Map:
 *                             type: string
 *                             example: "no"
 *                           other2Map:
 *                             type: string
 *                             example: ""
 *                           serviceId:
 *                             type: string
 *                             example: "6627c1f8e4b0a1d4c8e9f456"
 *                           serviceName:
 *                             type: string
 *                             example: "Tender Document Preparation"
 *                           servicePrice:
 *                             type: number
 *                             example: 5000
 *                           jobId:
 *                             type: number
 *                             example: 1024
 *                           orderId:
 *                             type: number
 *                             example: 5587
 *                           isUpToDate:
 *                             type: boolean
 *                             example: false
 *                           status:
 *                             type: string
 *                             example: "processing"
 *                           activityDate1:
 *                             type: number
 *                             example: 1717200000000
 *                           activityDate2:
 *                             type: number
 *                             example: 1719792000000
 *                     user:
 *                       type: string
 *                       example: "user@example.com"
 *                     totalPrice:
 *                       type: string
 *                       example: "5000"
 *                     orderId:
 *                       type: number
 *                       example: 5587
 *                     remainingBalance:
 *                       type: number
 *                       example: 45000
 *                     status:
 *                       type: string
 *                       example: "processing"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T10:30:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T10:30:00.000Z"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f123"
 *                 jobOrders:
 *                   - userMail: "user@example.com"
 *                     egpMail: "egp@company.com"
 *                     tenderId: "TND-2024-001"
 *                     SLOfCredit: "SL-98765"
 *                     liquidAssetsTenderAmount: "500000"
 *                     bankName: "Dutch-Bangla Bank"
 *                     other1Map: "no"
 *                     other2Map: ""
 *                     serviceId: "6627c1f8e4b0a1d4c8e9f456"
 *                     serviceName: "Tender Document Preparation"
 *                     servicePrice: 5000
 *                     jobId: 1024
 *                     orderId: 5587
 *                     isUpToDate: false
 *                     status: "processing"
 *                     activityDate1: 1717200000000
 *                     activityDate2: 1719792000000
 *                 user: "user@example.com"
 *                 totalPrice: "5000"
 *                 orderId: 5587
 *                 remainingBalance: 45000
 *                 status: "processing"
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const {
  getUserAllEgpMail,
  createJobOrder,
  getAllJobOrders,
  updateJobOrderStatus,
  getUserAllJobOrders,
  getUserAllJobOrdersCount,
  getUserRecentJobOrders,
  getByPassReport,
  getLtmLicenseSL,
  getSingleJobOrder,
} = require("../../controllers/jobOrder.controller");
const { authenticate } = require("../../middleware/auth");
const router = express.Router();

router.route("/").get(getAllJobOrders);
router.route("/user").get(getUserAllJobOrders);
router.route("/user/count").get(getUserAllJobOrdersCount);
router.route("/user/recent-order").get(getUserRecentJobOrders);
router.route("/user-egp-mail").get(getUserAllEgpMail);
router.route("/by-pass-report").get(authenticate, getByPassReport);
router.route("/ltm-license-sl").get(getLtmLicenseSL);
router.route("/create-jobOrder").post(createJobOrder);
router.route("/update-status").put(updateJobOrderStatus);
router.route("/:id").get(getSingleJobOrder);

module.exports = router;
