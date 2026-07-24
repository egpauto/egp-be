const express = require("express");
const app = express();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const compression = require("compression");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger.config");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");


app.use(compression());
app.set('trust proxy', 1);

app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());
app.use(mongoSanitize());

const globalLimiter = rateLimit({
  windowMs: 2 * 60 * 1000,
  max: 1000,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(globalLimiter);

const scheduler = require("./routes/v1/scheduler.route");
const routes = require("./routes/v1");

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: "EGP Tender Automation API Docs",
}));

app.get("/docs", (req, res) => {
  res.redirect("/api-docs");
});

// Health check endpoint for Docker/Dokploy/Load balancers
app.get("/health", (req, res) => {
  const mongoose = require("mongoose");
  const isDbConnected = mongoose.connection.readyState === 1;
  const healthCheck = {
    status: isDbConnected ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    database: isDbConnected ? "connected" : "disconnected"
  };
  res.status(isDbConnected ? 200 : 503).json(healthCheck);
});

// Scheduler routes (root level)
app.use("/", scheduler);

// API v1 routes
app.use("/api/v1", routes);

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error handling middleware (must be last)
app.use((err, req, res, next) => {
  console.error("Error:", err);

  // Don't leak error details in production
  const isDevelopment = process.env.NODE_ENV !== "production";

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    ...(isDevelopment && { stack: err.stack }),
  });
});

module.exports = app;