import express from "express";
import {
  detectViolation,
  getAllViolations,
  getMyViolations,
  getPayableViolations,
  lookupViolationsByVehicle,
} from "../controllers/violation.controller.js";
import {
  authenticate,
  requireAdmin,
  requireRegisteredVehicle,
  requireUser,
} from "../middleware/auth.js";

const router = express.Router();

router.post("/detect", authenticate, requireAdmin, detectViolation);
router.get("/all", authenticate, requireAdmin, getAllViolations);
router.get(
  "/mine",
  authenticate,
  requireUser,
  requireRegisteredVehicle,
  getMyViolations
);
router.get(
  "/payable",
  authenticate,
  requireUser,
  requireRegisteredVehicle,
  getPayableViolations
);
router.post(
  "/lookup",
  authenticate,
  requireUser,
  requireRegisteredVehicle,
  lookupViolationsByVehicle
);
router.get("/admin/all", authenticate, requireAdmin, getAllViolations);

export default router;
