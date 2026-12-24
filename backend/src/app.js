import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load env explicitly from backend root BEFORE anything else
dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env"),
});

// Import routes AFTER dotenv loads
import userRoutes from "./routes/user.routes.js";
import violationRoutes from "./routes/violation.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import serviceRoutes from "./routes/service.routes.js";

const app = express();
app.set("trust proxy", 1);

// Middlewares
app.use(cors());
app.use(express.json({ limit: "6mb" }));

// Test route
app.get("/home", (req, res) => {
  res.status(200).json({ message: "Backend running successfully" });
});

// Routes
app.use("/api/users", userRoutes);
app.use("/api/violations", violationRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/services", serviceRoutes);

const startServer = async () => {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hawk_react"
  );
  console.log(`MongoDB connected to "${mongoose.connection.name}"`);

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Backend startup failed:", error);
  process.exit(1);
});
