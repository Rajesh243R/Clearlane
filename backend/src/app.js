import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";

// Load env explicitly from backend root BEFORE anything else
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import User from "./models/user.model.js";
import Violation from "./models/violation.model.js";
import userRoutes from "./routes/user.routes.js";
import violationRoutes from "./routes/violation.routes.js";
import serviceRoutes from "./routes/service.routes.js";

const app = express();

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
app.use("/api/services", serviceRoutes);

const ensureCollections = async () => {
  const collections = await mongoose.connection.db
    .listCollections({}, { nameOnly: true })
    .toArray();
  const existingNames = new Set(collections.map(({ name }) => name));

  for (const model of [User, Violation]) {
    if (!existingNames.has(model.collection.collectionName)) {
      await model.createCollection();
    }
  }
};

const startServer = async () => {
  try {
    const mongoUri = process.env.MONGO_URI
      || "mongodb://127.0.0.1:27017/hawk_react";
    await mongoose.connect(mongoUri);
    await ensureCollections();
    console.log(`MongoDB connected to database "${mongoose.connection.name}"`);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

startServer();
