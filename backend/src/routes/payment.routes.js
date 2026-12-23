import express from "express";
import {
  createViolationPaymentOrder,
  verifyViolationPayment,
} from "../controllers/payment.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.post("/violations/:id/order", authenticate, createViolationPaymentOrder);
router.post("/violations/:id/verify", authenticate, verifyViolationPayment);

export default router;
