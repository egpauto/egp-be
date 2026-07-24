/**
 * @swagger
 * /api/v1/contact:
 *   post:
 *     summary: Submit contact form
 *     description: Submit a contact form message. Rate limited to 5 requests per 15 minutes.
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ContactForm'
 *     responses:
 *       200:
 *         description: Contact form submitted successfully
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
 *                   example: "Your message has been sent successfully"
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Validation failed"
 *               errors: ["Name is required", "Valid email is required"]
 *       429:
 *         description: Too many requests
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
 *                   example: "Too many requests. Please try again later."
 *       500:
 *         description: Failed to send email
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Failed to send email. Please try again later."
 */

/**
 * @swagger
 * /api/v1/contact/test-email:
 *   get:
 *     summary: Test email service
 *     description: Send a test email to verify email service configuration (development only)
 *     tags: [Contact]
 *     responses:
 *       200:
 *         description: Test email sent successfully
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
 *                   example: "Test email sent successfully"
 *       500:
 *         description: Email service error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  submitContactForm,
  sendTestContactEmail,
} = require("../../controllers/contact.controller");
const { validateContactForm } = require("../../middleware/validation");

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/", contactLimiter, validateContactForm, submitContactForm);
router.get("/test-email", sendTestContactEmail);

module.exports = router;
