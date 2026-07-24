/**
 * @swagger
 * /schedule-status:
 *   get:
 *     summary: Get scheduler status
 *     description: Check whether the main tender scheduler has run and retrieve the last execution timestamp.
 *     tags: [Scheduler]
 *     responses:
 *       200:
 *         description: Scheduler status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   description: Status message indicating if the scheduler has run
 *                 lastRun:
 *                   type: string
 *                   format: date-time
 *                   description: ISO 8601 timestamp of the last scheduler execution (absent if never run)
 *             examples:
 *               hasRun:
 *                 summary: Scheduler has run at least once
 *                 value:
 *                   message: "Scheduler has run."
 *                   lastRun: "2026-05-09T08:30:00.000Z"
 *               notRunYet:
 *                 summary: Scheduler has never run
 *                 value:
 *                   message: "Scheduler has not run yet."
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * /schedule-status-tenderIds:
 *   get:
 *     summary: Get tender ID scheduler status
 *     description: Check whether the tender ID archiving scheduler has run and retrieve the last execution timestamp.
 *     tags: [Scheduler]
 *     responses:
 *       200:
 *         description: Tender ID scheduler status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   description: Status message indicating if the tender ID scheduler has run
 *                 lastRun:
 *                   type: string
 *                   format: date-time
 *                   description: ISO 8601 timestamp of the last tender ID scheduler execution (absent if never run)
 *             examples:
 *               hasRun:
 *                 summary: Scheduler has run at least once
 *                 value:
 *                   message: "Scheduler has run."
 *                   lastRun: "2026-05-09T10:15:00.000Z"
 *               notRunYet:
 *                 summary: Scheduler has never run
 *                 value:
 *                   message: "Scheduler has not run yet."
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

const express = require("express");
const { getScheduleStatus, getTenderIdScheduleStatus } = require("../../controllers/scheduler.controller");

const router = express.Router();

router.get("/schedule-status", getScheduleStatus);
router.get("/schedule-status-tenderIds", getTenderIdScheduleStatus);

module.exports = router;
