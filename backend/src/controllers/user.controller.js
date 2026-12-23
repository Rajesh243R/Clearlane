import httpStatus from "http-status";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/user.model.js";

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
    await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: passwordHash,
      role: "user",
    });
    return res
      .status(httpStatus.CREATED)
      .json({ message: "User registered successfully" });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(httpStatus.CONFLICT)
        .json({ message: "User already exists" });
    }

    console.error("User registration failed:", error);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "User registration failed" });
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
    });
  } catch (error) {
    console.error("User login failed:", error);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Login failed" });
  }
};

const adminLogin = async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Please provide admin email and password" });
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password +token");

    if (
      !user ||
      user.role !== "admin" ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Invalid administrator credentials" });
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
  });
};

export { register, login, adminLogin, logout, getProfile };
