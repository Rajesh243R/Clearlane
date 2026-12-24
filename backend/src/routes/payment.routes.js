import express from "express";
import {
  createViolationPaymentOrder,
  verifyViolationPayment,
} from "../controllers/payment.controller.js";
import {
  authenticate,
  requireRegisteredVehicle,
  requireUser,
} from "../middleware/auth.js";

const router = express.Router();

router.post(
  "/violations/:id/order",
  authenticate,
  requireUser,
  requireRegisteredVehicle,
  createViolationPaymentOrder
);
router.post(
  "/violations/:id/verify",
  authenticate,
  requireUser,
  requireRegisteredVehicle,
  verifyViolationPayment
);

export default router;
