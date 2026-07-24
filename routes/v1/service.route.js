/**
 * @swagger
 * /api/v1/services:
 *   get:
 *     summary: Get all services
 *     description: Retrieve a list of all available services
 *     tags: [Service]
 *     responses:
 *       200:
 *         description: Services retrieved successfully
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
 *                         example: "6627c1f8e4b0a1d4c8e9f456"
 *                       serviceId:
 *                         type: number
 *                         example: 1
 *                       name:
 *                         type: string
 *                         example: "Tender Document Preparation"
 *                       description:
 *                         type: string
 *                         example: "Complete tender document preparation and formatting service"
 *                       price:
 *                         type: number
 *                         example: 5000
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
 *                   example: 5
 *             example:
 *               success: true
 *               data:
 *                 - _id: "6627c1f8e4b0a1d4c8e9f456"
 *                   serviceId: 1
 *                   name: "Tender Document Preparation"
 *                   description: "Complete tender document preparation and formatting service"
 *                   price: 5000
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *                 - _id: "6627c1f8e4b0a1d4c8e9f457"
 *                   serviceId: 2
 *                   name: "Bid Submission Assistance"
 *                   description: "Professional assistance with bid submission process"
 *                   price: 7000
 *                   createdAt: "2024-06-01T10:30:00.000Z"
 *                   updatedAt: "2024-06-01T10:30:00.000Z"
 *               count: 5
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/services/create-service:
 *   post:
 *     summary: Create a new service
 *     description: Create a new service offering
 *     tags: [Service]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Tender Preparation"
 *               description:
 *                 type: string
 *                 example: "Complete tender document preparation service"
 *               price:
 *                 type: number
 *                 example: 5000
 *     responses:
 *       201:
 *         description: Service created successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f456"
 *                     serviceId:
 *                       type: number
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: "Tender Preparation"
 *                     description:
 *                       type: string
 *                       example: "Complete tender document preparation service"
 *                     price:
 *                       type: number
 *                       example: 5000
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
 *                   example: "Service created successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f456"
 *                 serviceId: 1
 *                 name: "Tender Preparation"
 *                 description: "Complete tender document preparation service"
 *                 price: 5000
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Service created successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /api/v1/services/{id}:
 *   get:
 *     summary: Get single service
 *     description: Retrieve a specific service by ID
 *     tags: [Service]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service ID
 *     responses:
 *       200:
 *         description: Service retrieved successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f456"
 *                     serviceId:
 *                       type: number
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: "Tender Document Preparation"
 *                     description:
 *                       type: string
 *                       example: "Complete tender document preparation and formatting service"
 *                     price:
 *                       type: number
 *                       example: 5000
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
 *                   example: "Service retrieved successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f456"
 *                 serviceId: 1
 *                 name: "Tender Document Preparation"
 *                 description: "Complete tender document preparation and formatting service"
 *                 price: 5000
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T10:30:00.000Z"
 *               message: "Service retrieved successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   put:
 *     summary: Update service
 *     description: Update a specific service by ID
 *     tags: [Service]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Tender Preparation (Updated)"
 *               description:
 *                 type: string
 *                 example: "Updated description for tender preparation service"
 *               price:
 *                 type: number
 *                 example: 5500
 *     responses:
 *       200:
 *         description: Service updated successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f456"
 *                     serviceId:
 *                       type: number
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: "Tender Preparation (Updated)"
 *                     description:
 *                       type: string
 *                       example: "Updated description for tender preparation service"
 *                     price:
 *                       type: number
 *                       example: 5500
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
 *                   example: "Service updated successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f456"
 *                 serviceId: 1
 *                 name: "Tender Preparation (Updated)"
 *                 description: "Updated description for tender preparation service"
 *                 price: 5500
 *                 createdAt: "2024-06-01T10:30:00.000Z"
 *                 updatedAt: "2024-06-01T12:00:00.000Z"
 *               message: "Service updated successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 *   delete:
 *     summary: Delete service
 *     description: Delete a specific service by ID
 *     tags: [Service]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service ID
 *     responses:
 *       200:
 *         description: Service deleted successfully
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
 *                       example: "6627c1f8e4b0a1d4c8e9f456"
 *                     serviceId:
 *                       type: number
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: "Tender Document Preparation"
 *                     description:
 *                       type: string
 *                       example: "Complete tender document preparation and formatting service"
 *                     price:
 *                       type: number
 *                       example: 5000
 *                 message:
 *                   type: string
 *                   example: "Service deleted successfully"
 *             example:
 *               success: true
 *               data:
 *                 _id: "6627c1f8e4b0a1d4c8e9f456"
 *                 serviceId: 1
 *                 name: "Tender Document Preparation"
 *                 description: "Complete tender document preparation and formatting service"
 *                 price: 5000
 *               message: "Service deleted successfully"
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const {
  getAllService,
  createService,
  getSingleService,
  updateSingleService,
  deleteService,
} = require("../../controllers/service.controller");

const router = express.Router();

router.route("/").get(getAllService);
router.route("/create-service").post(createService);
router.route("/:id").get(getSingleService);
router.route("/:id").put(updateSingleService);
router.route("/:id").delete(deleteService);

module.exports = router;
