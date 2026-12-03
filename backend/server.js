import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";
import customerRoutes from "./routes/customer.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend applications (reflect origin dynamically to support local network testing)
app.use(cors({
  origin: true,
  credentials: true
}));

// Body parser (10mb limit to support base64 reference image uploads)
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Serve uploaded reference images statically
app.use("/uploads", express.static(uploadsDir));

// Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date() });
});

// Mount Routes
app.use("/api", publicRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/admin", adminRoutes);

// Serve built React frontend in production (when dist/ exists)
const distDir = path.join(__dirname, "../dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
      return next();
    }
    return res.sendFile(path.join(distDir, "index.html"));
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Global Error:", err.stack);
  res.status(500).json({
    success: false,
    message: "حدث خطأ غير متوقع في الخادم الداخلي."
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`  🎂 Rolly's Cake Backend running on:    `);
  console.log(`  ➜ Local: http://localhost:${PORT}/      `);
  console.log(`=========================================`);
});
