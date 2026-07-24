/**
 * @swagger
 * /api/v1/files/upload:
 *   post:
 *     summary: Upload a file
 *     description: Upload a single file to the server
 *     tags: [File]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: File to upload
 *     responses:
 *       200:
 *         description: File uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 fileUrl:
 *                   type: string
 *                   example: "https://example.com/uploads/file.pdf"
 *                 fileName:
 *                   type: string
 *                   example: "tender_document.pdf"
 *                 fileSize:
 *                   type: number
 *                   example: 245760
 *                 mimeType:
 *                   type: string
 *                   example: "application/pdf"
 *                 message:
 *                   type: string
 *                   example: "File uploaded successfully"
 *             example:
 *               success: true
 *               fileUrl: "https://example.com/uploads/file.pdf"
 *               fileName: "tender_document.pdf"
 *               fileSize: 245760
 *               mimeType: "application/pdf"
 *               message: "File uploaded successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");

const { uploadFile } = require("../../controllers/file.controller");
const upload = require("../../utils/upload");

const router = express.Router();

router.post("/upload", upload.single("file"), uploadFile);


module.exports = router;
