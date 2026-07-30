const express = require("express");
const multer = require("multer");
const path = require("path");
const {
  parseStlPdf,
  getAllStlData,
  getStlFilterOptions,
  getStlDataById,
  updateStlData,
  getStlStats,
  getDailyNppiAverage,
  updateDailyNppiAverage,
  getContractorPerformance,
  getMyStlCalculations,
} = require("../../controllers/stlPdf.controller");

const router = express.Router();
const { authenticate, authorize, optionalAuthenticate } = require("../../middleware/auth");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" ||
      path.extname(file.originalname).toLowerCase() === ".pdf";

    if (!isPdf) {
      return cb(new Error("Only PDF files are allowed"));
    }

    return cb(null, true);
  },
});

const handlePdfUpload = (req, res, next) => {
  upload.single("pdf")(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "PDF size exceeds 10MB limit",
        });
      }

      if (err.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({
          success: false,
          message: "Unexpected file field. Expected field name: 'pdf'",
        });
      }

      return res.status(400).json({
        success: false,
        message: `File upload error: ${err.message}`,
      });
    }

    // Handle other errors (like fileFilter errors)
    return res.status(400).json({
      success: false,
      message: err.message || "Invalid file upload",
    });
  });
};

/**
 * @swagger
 * /api/v1/stl/parse-pdf:
 *   post:
 *     summary: Parse STL PDF and extract tender data
 *     description: Upload a PDF file containing tender opening report and extract bidder data
 *     tags: [STL]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - pdf
 *             properties:
 *               pdf:
 *                 type: string
 *                 format: binary
 *                 description: PDF file to parse
 *     responses:
 *       200:
 *         description: PDF parsed successfully
 *       400:
 *         description: Bad request (invalid file or no file uploaded)
 *       500:
 *         description: Server error
 */

const disabledEndpoint = (req, res) => {
  res.status(503).json({
    success: false,
    message: "Something went wrong",
  });
};

router.post("/parse-pdf", disabledEndpoint);

/**
 * @swagger
 * /api/v1/stl/all:
 *   get:
 *     summary: Get all STL PDF data
 *     description: Retrieve all parsed STL PDF records from database
 *     tags: [STL]
 *     responses:
 *       200:
 *         description: STL data retrieved successfully
 *       500:
 *         description: Server error
 */

router.get("/all", getAllStlData);
router.get("/my-calculations", authenticate, getMyStlCalculations);
router.get("/stats", getStlStats);
router.get("/filter-options", getStlFilterOptions);
router.get("/daily-nppi-average", getDailyNppiAverage);
router.post("/daily-nppi-average", authenticate, authorize("admin"), updateDailyNppiAverage);
router.get("/contractor-performance", getContractorPerformance);

/**
 * @swagger
 * /api/v1/stl/{id}:
 *   get:
 *     summary: Get STL PDF data by ID
 *     description: Retrieve specific STL PDF record by its ID
 *     tags: [STL]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: STL data ID
 *     responses:
 *       200:
 *         description: STL data retrieved successfully
 *       404:
 *         description: STL data not found
 *       500:
 *         description: Server error
 */

router.get("/:id", getStlDataById);

/**
 * @swagger
 * /api/v1/stl/{id}:
 *   patch:
 *     summary: Update STL PDF data by ID
 *     description: Update specific STL PDF record by its ID
 *     tags: [STL]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: STL data ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estimateCost:
 *                 type: number
 *               priceIndex:
 *                 type: number
 *     responses:
 *       200:
 *         description: STL data updated successfully
 *       404:
 *         description: STL data not found
 *       500:
 *         description: Server error
 */

router.patch("/:id", optionalAuthenticate, updateStlData);

module.exports = router;
