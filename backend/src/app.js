import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.route.js";
import albumRoutes from "./routes/album.route.js";
import clientRoutes from "./routes/client.route.js";
import clientAccessRoutes from "./routes/client-access.route.js";
import settingsRoutes from "./routes/settings.route.js";
import analyticsRoutes from "./routes/analytics.route.js";
import connectDB from "./config/db.js";

const app = express();
app.set("trust proxy", 1);

const staticOrigins = [
  "https://photo-proof-gallery.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "http://localhost:5000",
];
const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = [...new Set([...staticOrigins, ...configuredOrigins])];

app.use(
  cors({
    origin: (origin, callback) => {
      // Requests without an Origin header are typically server-to-server or health checks.
      if (!origin) return callback(null, true);
      return callback(null, allowedOrigins.includes(origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

app.use(express.json());
app.use(cookieParser());

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database unavailable for request.", error);
    res.status(503).json({
      success: false,
      message: "Database unavailable. Please try again shortly.",
    });
  }
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Photo studio API is running..",
  });
});

app.use(["/api/v1/auth", "/api/auth"], authRoutes);
app.use(["/api/v1/albums", "/api/albums"], albumRoutes);
app.use(["/api/v1/clients", "/api/clients"], clientRoutes);
app.use(["/api/v1/settings", "/api/settings"], settingsRoutes);
app.use(["/api/v1/analytics", "/api/analytics"], analyticsRoutes);
app.use(["/api/v1/a", "/api/a"], clientAccessRoutes);

export default app;
