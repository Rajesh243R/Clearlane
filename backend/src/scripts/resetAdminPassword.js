import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { createInterface } from "readline/promises";
import { fileURLToPath } from "url";
import User from "../models/user.model.js";

dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env"),
});

const promptHidden = (prompt) =>
  new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== "function") {
      reject(new Error("Run this command from an interactive terminal."));
      return;
    }

    let value = "";
    const cleanup = () => {
      input.removeListener("data", handleInput);
      input.setRawMode(false);
      input.pause();
    };
    const handleInput = (chunk) => {
      for (const character of chunk) {
        if (character === "\u0003") {
          cleanup();
          process.stdout.write("\n");
          reject(new Error("Password reset cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          cleanup();
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
        } else if (character >= " ") {
          value += character;
        }
      }
    };

    process.stdout.write(prompt);
    input.setEncoding("utf8");
    input.setRawMode(true);
    input.resume();
    input.on("data", handleInput);
  });

const resetAdminPassword = async () => {
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  let email;
  try {
    email = (await prompt.question("Admin email: ")).trim().toLowerCase();
  } finally {
    prompt.close();
  }
  if (!email) {
    throw new Error("Admin email is required.");
  }

  const password = await promptHidden("New password (minimum 12 characters): ");
  const confirmation = await promptHidden("Confirm new password: ");
  if (password.length < 12) {
    throw new Error("Admin passwords must be at least 12 characters.");
  }
  if (password !== confirmation) {
    throw new Error("Passwords do not match.");
  }

  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hawk_react"
  );
  try {
    const user = await User.findOne({ email, role: "admin" }).select("+token");
    if (!user) {
      throw new Error("No administrator account was found for that email.");
    }

    user.password = await bcrypt.hash(password, 12);
    user.token = null;
    await user.save();
    console.log("Admin password reset successfully. Existing admin sessions were revoked.");
  } finally {
    await mongoose.disconnect();
  }
};

resetAdminPassword().catch((error) => {
  console.error(error.message || "Could not reset the administrator password.");
  process.exitCode = 1;
});
