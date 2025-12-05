/// <reference path="./types/express.d.ts" />
import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

// Import routes
import authRoutes from "./routes/auth.routes";
import poemsRoutes from "./routes/poems.routes";
import profilesRoutes from "./routes/profiles.routes";
import interactionsRoutes from "./routes/interactions.routes";
import followsRoutes from "./routes/follows.routes";
import searchRoutes from "./routes/search.routes";
import analyticsRoutes from "./routes/analytics.routes";
import uploadRoutes from "./routes/upload.routes";

// Load environment variables

const app: Express = express();

// Security Middleware
app.use(helmet()); // Secure HTTP headers
app.use(morgan("dev")); // Logging

// Rate Limiting (100 requests per 15 minutes)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many requests from this IP, please try again after 15 minutes",
});
app.use(limiter);

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5174",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});
console.log("CORS dari env:", process.env.CORS_ORIGIN);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/poems", poemsRoutes);
app.use("/api/profiles", profilesRoutes);
app.use("/api/interactions", interactionsRoutes);
app.use("/api/follows", followsRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/upload", uploadRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
