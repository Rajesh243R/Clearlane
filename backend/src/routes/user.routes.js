import express from "express";
import {
  register,
  registerVehicle,
  login,
  adminLogin,
  logout,
  getProfile
} from "../controllers/user.controller.js";
import { authenticate, requireUser } from "../middleware/auth.js";

const router = express.Router();

/**
 * @route   POST /api/users/register
 * @desc    Register new user
 */
router.post("/register", register);
router.put("/vehicle", authenticate, requireUser, registerVehicle);

/**
 * @route   POST /api/users/login
 * @desc    Login user
 */
router.post("/login", login);

router.post("/admin/login", adminLogin);

/**
 * @route   GET /api/users/logout
 * @desc    Logout user (token based)
 */
router.get("/logout", logout);
router.post("/logout", authenticate, logout);

/**
 * @route   GET /api/users/profile
 * @desc    Get user profile using token
 */
router.get("/profile", authenticate, getProfile);

export default router;
