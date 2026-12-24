import httpStatus from "http-status";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/user.model.js";
import {
  isValidVehicleNumber,
  normalizeVehicleNumber,
} from "../utils/vehicleNumber.js";
import { isAdminAccessCodeValid } from "../utils/adminAccessCode.js";
import {
  clearAdminAccessFailures,
  getAdminAccessLockoutMs,
  recordAdminAccessFailure,
} from "../utils/adminAccessAttempts.js";

const register = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    password.length < 8 ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message:
        "Name, email, and a password of at least 8 characters with a number and special symbol are required",
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const token = crypto.randomBytes(32).toString("hex");
    await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: passwordHash,
      token,
      role: "user",
    });
    return res.status(httpStatus.CREATED).json({
      message: "User registered successfully",
      token,
      role: "user",
      vehicleComplete: false,
    });
  } catch (error) {
    if (error.code === 11000) {
      const message = error.keyPattern?.["vehicle.vehicleNumber"]
        ? "This vehicle is already registered"
        : "User already exists";
      return res
        .status(httpStatus.CONFLICT)
        .json({ message });
    }

    console.error("User registration failed:", error);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "User registration failed" });
  }
};

const registerVehicle = async (req, res) => {
  const { vehicleNumber, vehicleType, makeModel } = req.body || {};
  const normalizedVehicleNumber = normalizeVehicleNumber(vehicleNumber);

  if (
    !isValidVehicleNumber(normalizedVehicleNumber) ||
    !["car", "bike"].includes(vehicleType) ||
    (makeModel !== undefined && typeof makeModel !== "string") ||
    (typeof makeModel === "string" && makeModel.trim().length > 80)
  ) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: "Provide a valid vehicle number and type",
    });
  }

  if (req.user.vehicle?.vehicleNumber) {
    return res
      .status(httpStatus.CONFLICT)
      .json({ message: "A vehicle is already registered to this account" });
  }

  try {
    const existingVehicle = await User.findOne({
      "vehicle.vehicleNumber": normalizedVehicleNumber,
      _id: { $ne: req.user._id },
    });
    if (existingVehicle) {
      return res
        .status(httpStatus.CONFLICT)
        .json({ message: "This vehicle is already registered" });
    }

    req.user.vehicle = {
      vehicleNumber: normalizedVehicleNumber,
      vehicleType,
      makeModel: typeof makeModel === "string" ? makeModel.trim() : "",
    };
    await req.user.save();
    return res.status(httpStatus.OK).json({
      message: "Vehicle registered successfully",
      vehicle: req.user.vehicle,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(httpStatus.CONFLICT)
        .json({ message: "This vehicle is already registered" });
    }
    console.error("Vehicle registration failed:", error);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Vehicle registration failed" });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Please provide email and password" });
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password +token");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Invalid email or password" });
    }
    if (user.role === "admin") {
      return res.status(httpStatus.FORBIDDEN).json({
        message: "Administrator accounts must use the separate admin login.",
      });
    }

    user.token = crypto.randomBytes(32).toString("hex");
    await user.save();

    return res.status(httpStatus.OK).json({
      message: "Login successful",
      token: user.token,
      role: user.role,
      vehicleComplete: Boolean(user.vehicle?.vehicleNumber),
    });
  } catch (error) {
    console.error("User login failed:", error);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Login failed" });
  }
};

const adminLogin = async (req, res) => {
  const providedAccessCode =
    typeof req.body?.accessCode === "string"
      ? req.body.accessCode.trim().toUpperCase()
      : "";

  if (!/^[A-Z0-9]{6}$/.test(providedAccessCode)) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Enter the 6-character administrator access code" });
  }

  const configuredAccessCode = process.env.ADMIN_ACCESS_CODE
    ?.trim()
    .toUpperCase();
  if (!configuredAccessCode || !/^[A-Z0-9]{6}$/.test(configuredAccessCode)) {
    console.error(
      "Administrator access code is missing or is not exactly 6 alphanumeric characters."
    );
    return res.status(httpStatus.SERVICE_UNAVAILABLE).json({
      message: "Administrator access code is not configured correctly",
    });
  }
  const clientKey = req.ip || req.socket?.remoteAddress || "unknown";
  const lockoutMs = getAdminAccessLockoutMs(clientKey);
  if (lockoutMs) {
    res.set("Retry-After", String(Math.ceil(lockoutMs / 1000)));
    return res.status(httpStatus.TOO_MANY_REQUESTS).json({
      message: "Too many incorrect codes. Try again later.",
    });
  }
  if (!isAdminAccessCodeValid(providedAccessCode, configuredAccessCode)) {
    recordAdminAccessFailure(clientKey);
    return res.status(httpStatus.UNAUTHORIZED).json({
      message: "Invalid administrator credentials or access code",
    });
  }
  clearAdminAccessFailures(clientKey);

  try {
    const user = await User.findOne({ role: "admin" })
      .select("+token")
      .sort({ createdAt: 1 });
    if (!user) {
      return res.status(httpStatus.SERVICE_UNAVAILABLE).json({
        message: "Administrator account is not configured",
      });
    }

    user.token = crypto.randomBytes(32).toString("hex");
    await user.save();

    return res.status(httpStatus.OK).json({
      message: "Administrator login successful",
      token: user.token,
      role: user.role,
    });
  } catch (error) {
    console.error("Administrator login failed:", error);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Administrator login failed" });
  }
};

const logout = async (req, res) => {
  try {
    const queryToken =
      typeof req.query.token === "string" && req.query.token.trim()
        ? req.query.token.trim()
        : null;
    const user = req.user || (queryToken ? await User.findOne({ token: queryToken }).select("+token") : null);
    if (!user) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Invalid token" });
    }

    user.token = null;
    await user.save();
    return res
      .status(httpStatus.OK)
      .json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("User logout failed:", error);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Logout failed" });
  }
};

const getProfile = (req, res) => {
  return res.status(httpStatus.OK).json({
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    vehicle: req.user.vehicle || null,
  });
};

export { register, registerVehicle, login, adminLogin, logout, getProfile };
