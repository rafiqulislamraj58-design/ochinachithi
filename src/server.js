import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";
import startBottleExpirationJob from "./modules/bottle/jobs/bottleExpiration.job.js";

const PORT = process.env.PORT || 5000;

let server;
let expirationJob;
let isShuttingDown = false;

const startServer = async () => {
  try {
    await connectDB();

    expirationJob = startBottleExpirationJob();

    server = app.listen(PORT, () => {
      console.log(`Ochenachithi server running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("HTTP Server Error:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.log(`${signal} received. Shutting down gracefully...`);

  expirationJob?.stop();

  if (server) {
    server.close(async (error) => {
      if (error) {
        console.error("HTTP Server shutdown error:", error);
      }

      try {
        await mongoose.connection.close();
        console.log("MongoDB connection closed");
        process.exit(error ? 1 : 0);
      } catch (shutdownError) {
        console.error("Shutdown failed:", shutdownError.message);
        process.exit(1);
      }
    });
  } else {
    await mongoose.connection.close();
    process.exit(0);
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();