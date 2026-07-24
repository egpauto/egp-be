/**
 * @swagger
 * /api/v1/promoCode:
 *   get:
 *     summary: Get all promo codes
 *     description: Retrieve a list of all promotional codes
 *     tags: [Promo Code]
 *     responses:
 *       200:
 *         description: Promo codes retrieved successfully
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
 *                       name:
 *                         type: string
 *                         example: "Summer Discount"
 *                       code:
 *                         type: string
 *                         example: "SUMMER2024"
 *                       percent:
 *                         type: number
 *                         example: 20
 *                       isValidate:
 *                         type: boolean
 *                         example: true
 *                       deadline:
 *                         type: string
 *                         example: "2024-12-31"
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
 *                   example: 8
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9f789"
 *                   name: "Summer Discount"
 *                   code: "SUMMER2024"
 *                   percent: 20
 *                   isValidate: true
 *                   deadline: "2024-12-31"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *                 - _id: "6627c1f8e4b0a1d4c8e9f790"
 *                   name: "First Time Buyer"
 *                   code: "WELCOME10"
 *                   percent: 10
 *                   isValidate: true
 *                   deadline: "2025-06-30"
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *               count: 8
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/promoCode/create-promoCode:
 *   post:
 *     summary: Create a promo code
 *     description: Create a new promotional code
 *     tags: [Promo Code]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Summer Discount"
 *               code:
 *                 type: string
 *                 example: "SUMMER2024"
 *               percent:
 *                 type: number
 *                 example: 20
 *               deadline:
 *                 type: string
 *                 example: "2024-12-31"
 *     responses:
 *       201:
 *         description: Promo code created successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f789"
 *                     name:
 *                       type: string
 *                       example: "Summer Discount"
 *                     code:
 *                       type: string
 *                       example: "SUMMER2024"
 *                     percent:
 *                       type: number
 *                       example: 20
 *                     isValidate:
 *                       type: boolean
 *                       example: true
 *                     deadline:
 *                       type: string
 *                       example: "2024-12-31"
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
 *                   example: "Promo code created successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f789"
 *                 name: "Summer Discount"
 *                 code: "SUMMER2024"
 *                 percent: 20
 *                 isValidate: true
 *                 deadline: "2024-12-31"
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Promo code created successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/promoCode/findByCode/{code}:
 *   get:
 *     summary: Get promo code by code
 *     description: Retrieve a specific promo code by its code string
 *     tags: [Promo Code]
 *     parameters:
 *       - in: path
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *         description: Promo code string
 *         example: "SUMMER2024"
 *     responses:
 *       200:
 *         description: Promo code retrieved successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f789"
 *                     name:
 *                       type: string
 *                       example: "Summer Discount"
 *                     code:
 *                       type: string
 *                       example: "SUMMER2024"
 *                     percent:
 *                       type: number
 *                       example: 20
 *                     isValidate:
 *                       type: boolean
 *                       example: true
 *                     deadline:
 *                       type: string
 *                       example: "2024-12-31"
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
 *                   example: "Promo code found"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f789"
 *                 name: "Summer Discount"
 *                 code: "SUMMER2024"
 *                 percent: 20
 *                 isValidate: true
 *                 deadline: "2024-12-31"
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Promo code found"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/promoCode/{id}:
 *   get:
 *     summary: Get promo code by ID
 *     description: Retrieve a specific promo code by its MongoDB ID
 *     tags: [Promo Code]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Promo code MongoDB ID
 *     responses:
 *       200:
 *         description: Promo code retrieved successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f789"
 *                     name:
 *                       type: string
 *                       example: "Summer Discount"
 *                     code:
 *                       type: string
 *                       example: "SUMMER2024"
 *                     percent:
 *                       type: number
 *                       example: 20
 *                     isValidate:
 *                       type: boolean
 *                       example: true
 *                     deadline:
 *                       type: string
 *                       example: "2024-12-31"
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
 *                   example: "Promo code retrieved successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f789"
 *                 name: "Summer Discount"
 *                 code: "SUMMER2024"
 *                 percent: 20
 *                 isValidate: true
 *                 deadline: "2024-12-31"
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Promo code retrieved successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   put:
 *     summary: Update promo code
 *     description: Update a specific promo code
 *     tags: [Promo Code]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Promo code MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Summer Discount (Updated)"
 *               code:
 *                 type: string
 *                 example: "SUMMER2024"
 *               percent:
 *                 type: number
 *                 example: 25
 *               isValidate:
 *                 type: boolean
 *                 example: true
 *               deadline:
 *                 type: string
 *                 example: "2025-06-30"
 *     responses:
 *       200:
 *         description: Promo code updated successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f789"
 *                     name:
 *                       type: string
 *                       example: "Summer Discount (Updated)"
 *                     code:
 *                       type: string
 *                       example: "SUMMER2024"
 *                     percent:
 *                       type: number
 *                       example: 25
 *                     isValidate:
 *                       type: boolean
 *                       example: true
 *                     deadline:
 *                       type: string
 *                       example: "2025-06-30"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T10:30:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-06-01T12:00:00.000Z"
 *                 message:
 *                   type: string
 *                   example: "Promo code updated successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f789"
 *                 name: "Summer Discount (Updated)"
 *                 code: "SUMMER2024"
 *                 percent: 25
 *                 isValidate: true
 *                 deadline: "2025-06-30"
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T12:00:00.000Z"
 *               message: "Promo code updated successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   delete:
 *     summary: Delete promo code
 *     description: Delete a specific promo code
 *     tags: [Promo Code]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Promo code MongoDB ID
 *     responses:
 *       200:
 *         description: Promo code deleted successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f789"
 *                     name:
 *                       type: string
 *                       example: "Summer Discount"
 *                     code:
 *                       type: string
 *                       example: "SUMMER2024"
 *                     percent:
 *                       type: number
 *                       example: 20
 *                     isValidate:
 *                       type: boolean
 *                       example: true
 *                     deadline:
 *                       type: string
 *                       example: "2024-12-31"
 *                 message:
 *                   type: string
 *                   example: "Promo code deleted successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f789"
 *                 name: "Summer Discount"
 *                 code: "SUMMER2024"
 *                 percent: 20
 *                 isValidate: true
 *                 deadline: "2024-12-31"
 *               message: "Promo code deleted successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const {
  getAllPromoCode,
  createPromoCode,
  getSinglePromoCode,
  updateSinglePromoCode,
  deletePromoCode,
  getSinglePromoCodeByCode,
} = require("../../controllers/promoCode.controller");

const router = express.Router();

router.route("/").get(getAllPromoCode);
router.route("/create-promoCode").post(createPromoCode);
router.route("/:id").get(getSinglePromoCode);
router.route("/findByCode/:code").get(getSinglePromoCodeByCode);
router.route("/:id").put(updateSinglePromoCode);
router.route("/:id").delete(deletePromoCode);

module.exports = router;
