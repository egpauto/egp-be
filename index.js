const mongoose = require("mongoose");
const http = require("http");
const dotenv = require("dotenv").config();
const app = require("./app");
const { initSocket } = require("./socket");
const scheduler = require("./utils/scheduler");
const tenderIdScheduler = require("./utils/tenderIdScheduler");

//server
const url = process.env.MONGODB_URI;
if (!url) {
  throw new Error("MONGODB_URI is required");
}

mongoose.connect(url)
  .then(() => {
    console.log("Database Connection successful");
  })
  .catch((error) => {
    console.error("Database Connection failed:", error);
  });

const port = process.env.PORT || 5000;
const host = process.env.HOST || "0.0.0.0";

const server = http.createServer(app);
initSocket(server);

scheduler();
tenderIdScheduler();

server.listen(port, host, () => {
  console.log(`App is Running on ${host}:${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`Health check: http://${host}:${port}/health`);
});

// Graceful shutdown handling
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  mongoose.connection.close().then(() => {
    console.log("MongoDB connection closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT signal received: closing HTTP server");
  mongoose.connection.close().then(() => {
    console.log("MongoDB connection closed");
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  // Don't exit immediately - let the server try to handle it
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  // Don't exit immediately - let the server try to handle it
});
