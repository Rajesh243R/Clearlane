import express from "express";
import {
  detectViolation,
  getAllViolations,
  getPayableViolations,
} from "../controllers/violation.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/detect", authenticate, detectViolation);
router.get("/all", authenticate, requireAdmin, getAllViolations);
router.get("/payable", authenticate, getPayableViolations);
router.get("/admin/all", authenticate, requireAdmin, getAllViolations);

export default router;
