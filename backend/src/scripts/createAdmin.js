import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/user.model.js";

dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env"),
});

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || randomBytes(24).toString("base64url");
const generatedPassword = !process.env.ADMIN_PASSWORD;

const createAdmin = async () => {
  if (!email) {
    throw new Error("Set ADMIN_EMAIL before creating the administrator account.");
  }
  if (password.length < 12) {
    throw new Error("Admin passwords must be at least 12 characters.");
  }

  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hawk_react"
  );

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("That email already has an account; no account was changed.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    name: "ClearLane Administrator",
    email,
    password: passwordHash,
    role: "admin",
  });

  console.log(`Administrator created: ${email}`);
  if (generatedPassword) {
    console.log(`Initial admin password: ${password}`);
  } else {
    console.log("The provided password was stored as a hash.");
  }
};

createAdmin()
  .catch((error) => {
    console.error(error.message || "Could not create the administrator.");
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) {
      await mongoose.disconnect();
    }
  });
