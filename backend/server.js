import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import multer from "multer";
import "dotenv/config";
import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import adminRouter from "./routers/adminRoute.js";
import doctorRouter from "./routers/doctorRoute.js";
import userRouter from "./routers/userRoute.js";
import aiRouter from "./routers/aiRoute.js";

// app config
const app = express();
const PORT = process.env.PORT || 4000;

// Trust reverse proxy headers (required for accurate IP rate-limiting on Render)
app.set("trust proxy", 1);

const DEFAULT_ALLOWED_ORIGINS = [
  "https://medicai-rz59.onrender.com",
  "https://medicai-dashboard.onrender.com",
  "http://localhost:5173",
  "http://localhost:5174",
];

const envOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set([
  ...DEFAULT_ALLOWED_ORIGINS,
  ...envOrigins,
]);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser / same-origin / health check requests without Origin header
    if (!origin) {
      return callback(null, true);
    }
    const normalizedOrigin = origin.replace(/\/+$/, "");
    if (allowedOrigins.has(normalizedOrigin)) {
      return callback(null, true);
    }
    const error = new Error(`Origin ${origin} is not allowed by CORS`);
    error.statusCode = 403;
    return callback(error);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "token",
    "aToken",
    "dToken",
    "atoken",
    "dtoken",
  ],
  credentials: true,
  optionsSuccessStatus: 204,
};

// Core middlewares (CORS first so even errors & rate-limit responses carry CORS headers)
app.use(cors(corsOptions));
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// Health check endpoint (supports optional ?db=1 ping to keep Atlas awake)
app.get("/health", async (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  const payload = {
    success: true,
    status: dbReady ? "ok" : "degraded",
    dbReady,
    uptime: process.uptime(),
  };

  if (req.query.db === "1" && dbReady && mongoose.connection.db) {
    try {
      const start = Date.now();
      await mongoose.connection.db.admin().ping();
      payload.dbPingMs = Date.now() - start;
    } catch (pingError) {
      return res.status(503).json({
        success: false,
        status: "degraded",
        dbReady: false,
        message: "Database ping failed",
        uptime: process.uptime(),
      });
    }
  }

  return res.status(dbReady ? 200 : 503).json(payload);
});

// API endpoints
app.use("/api/admin", adminRouter);
app.use("/api/doctor", doctorRouter);
app.use("/api/user", userRouter);
app.use("/api/ai", aiRouter);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Express error handler
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File is too large. Maximum allowed image size is 5 MB."
        : err.message;
    return res.status(400).json({ success: false, message });
  }

  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  const statusCode = err?.statusCode || err?.status || 500;
  if (statusCode >= 500) {
    console.error("Unhandled server error:", err);
  }

  return res.status(statusCode).json({
    success: false,
    message: err?.message || "Internal server error",
  });
});

// Bootstrap server only after MongoDB connection is established
const startServer = async () => {
  try {
    await connectDB();
    connectCloudinary();

    const server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Server failed to start:", error.message);
    process.exit(1);
  }
};

startServer();
