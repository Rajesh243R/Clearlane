import { randomBytes } from "crypto";
import Razorpay from "razorpay";
import Violation from "../models/violation.model.js";
import { isValidRazorpaySignature } from "../utils/paymentSignature.js";

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId?.startsWith("rzp_test_") || !keySecret) return null;
  return {
    keyId,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
  };
};

const getViolationForPayment = async (id) => {
  if (!/^[a-f\d]{24}$/i.test(id || "")) return null;
  return Violation.findById(id);
};

export const createViolationPaymentOrder = async (req, res) => {
  const razorpay = getRazorpay();
  if (!razorpay) {
    return res.status(503).json({
      message: "Online payments are not configured. Add Razorpay test keys to backend/.env.",
    });
  }

  try {
    const violation = await getViolationForPayment(req.params.id);
    if (!violation) {
      return res.status(404).json({ message: "Violation not found" });
    }
    if (!Number.isSafeInteger(violation.fineAmount) || violation.fineAmount <= 0) {
      return res.status(400).json({ message: "This violation has no payable fine" });
    }
    if (violation.paymentStatus === "paid") {
      return res.status(409).json({ message: "This violation has already been paid" });
    }

    if (violation.paymentStatus === "pending" && violation.razorpayOrderId) {
      const existingOrder = await razorpay.client.orders.fetch(violation.razorpayOrderId);
      if (
        ["created", "attempted"].includes(existingOrder.status) &&
        existingOrder.amount === violation.fineAmount * 100 &&
        existingOrder.currency === "INR"
      ) {
        return res.json({
          keyId: razorpay.keyId,
          order: existingOrder,
          vehicleNumber: violation.vehicleNumber,
        });
      }
      if (existingOrder.status === "paid") {
        const { items = [] } = await razorpay.client.orders.fetchPayments(existingOrder.id);
        const capturedPayment = items.find((payment) =>
          payment.status === "captured" &&
          payment.amount === violation.fineAmount * 100 &&
          payment.currency === "INR"
        );
        if (capturedPayment) {
          violation.paymentStatus = "paid";
          violation.razorpayPaymentId = capturedPayment.id;
          violation.paidAt = new Date(capturedPayment.captured_at * 1000);
          await violation.save();
          return res.status(409).json({ message: "This violation has already been paid" });
        }
        return res.status(409).json({
          message: "Payment is processing. Refresh the violation list before retrying.",
        });
      }
    }

    const order = await razorpay.client.orders.create({
      amount: violation.fineAmount * 100,
      currency: "INR",
      receipt: `v_${violation._id}_${randomBytes(6).toString("hex")}`,
      notes: { violationId: String(violation._id) },
    });

    violation.paymentStatus = "pending";
    violation.razorpayOrderId = order.id;
    violation.razorpayPaymentId = "";
    violation.paidAt = null;
    await violation.save();

    return res.status(201).json({
      keyId: razorpay.keyId,
      order,
      vehicleNumber: violation.vehicleNumber,
    });
  } catch (error) {
    console.error("Failed to create Razorpay order:", error);
    return res.status(500).json({ message: "Could not start payment. Please try again." });
  }
};

export const verifyViolationPayment = async (req, res) => {
  const razorpay = getRazorpay();
  if (!razorpay) {
    return res.status(503).json({
      message: "Online payments are not configured. Add Razorpay test keys to backend/.env.",
    });
  }

  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } =
    req.body || {};
  if (
    !isValidRazorpaySignature({
      orderId,
      paymentId,
      signature,
      secret: process.env.RAZORPAY_KEY_SECRET?.trim(),
    })
  ) {
    return res.status(400).json({ message: "Payment verification failed" });
  }

  try {
    const violation = await getViolationForPayment(req.params.id);
    if (!violation) {
      return res.status(404).json({ message: "Violation not found" });
    }
    if (violation.paymentStatus === "paid") {
      if (violation.razorpayPaymentId === paymentId) {
        return res.json({ message: "Payment already verified", data: violation });
      }
      return res.status(409).json({ message: "This violation has already been paid" });
    }
    if (violation.razorpayOrderId !== orderId || violation.paymentStatus !== "pending") {
      return res.status(400).json({ message: "Payment order does not match this violation" });
    }

    const payment = await razorpay.client.payments.fetch(paymentId);
    if (
      payment.order_id !== orderId ||
      payment.amount !== violation.fineAmount * 100 ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({ message: "Payment details do not match the fine" });
    }
    if (payment.status !== "captured") {
      return res.status(409).json({
        message: "Payment has not been captured yet. Please wait and try again.",
      });
    }

    const updatedViolation = await Violation.findOneAndUpdate(
      { _id: violation._id, paymentStatus: "pending", razorpayOrderId: orderId },
      {
        $set: {
          paymentStatus: "paid",
          razorpayPaymentId: paymentId,
          paidAt: new Date(),
        },
      },
      { new: true }
    );
    if (!updatedViolation) {
      const currentViolation = await Violation.findById(violation._id);
      if (currentViolation?.razorpayPaymentId === paymentId) {
        return res.json({ message: "Payment already verified", data: currentViolation });
      }
      return res.status(409).json({ message: "This violation has already been paid" });
    }

    return res.json({ message: "Payment verified", data: updatedViolation });
  } catch (error) {
    console.error("Failed to verify Razorpay payment:", error);
    return res.status(500).json({ message: "Could not verify payment. Please try again." });
  }
};
