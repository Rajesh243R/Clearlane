import { randomBytes } from "crypto";
import Violation from "../models/violation.model.js";
import { userViolationFilter } from "../utils/violationAccess.js";

const isFakeOrderId = (id) => typeof id === "string" && id.startsWith("fake_order_");

const getViolationForPayment = async (id, user) => {
  if (!/^[a-f\d]{24}$/i.test(id || "")) return null;
  return Violation.findOne({ _id: id, ...userViolationFilter(user) });
};

export const createViolationPaymentOrder = async (req, res) => {
  try {
    const violation = await getViolationForPayment(req.params.id, req.user);
    if (!violation) {
      return res.status(404).json({ message: "Violation not found" });
    }
    if (!Number.isSafeInteger(violation.fineAmount) || violation.fineAmount <= 0) {
      return res.status(400).json({ message: "This violation has no payable fine" });
    }
    if (violation.paymentStatus === "paid") {
      return res.status(409).json({ message: "This violation has already been paid" });
    }

    const orderId =
      violation.paymentStatus === "pending" && isFakeOrderId(violation.razorpayOrderId)
        ? violation.razorpayOrderId
        : `fake_order_${randomBytes(8).toString("hex")}`;

    const order = {
      id: orderId,
      amount: violation.fineAmount * 100,
      currency: "INR",
      status: "created",
    };

    const isNewOrder = orderId !== violation.razorpayOrderId || violation.paymentStatus !== "pending";
    if (isNewOrder) {
      violation.paymentStatus = "pending";
      violation.razorpayOrderId = orderId;
      violation.razorpayPaymentId = "";
      violation.paidAt = null;
      await violation.save();
    }

    return res.status(isNewOrder ? 201 : 200).json({
      mode: "fake",
      keyId: "fake_test_gateway",
      order,
      vehicleNumber: violation.vehicleNumber,
    });
  } catch (error) {
    console.error("Failed to create payment order:", error);
    return res.status(500).json({ message: "Could not start payment. Please try again." });
  }
};

export const verifyViolationPayment = async (req, res) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId } = req.body || {};

  if (!isFakeOrderId(orderId)) {
    return res.status(400).json({ message: "Invalid payment order" });
  }

  try {
    const violation = await getViolationForPayment(req.params.id, req.user);
    if (!violation) {
      return res.status(404).json({ message: "Violation not found" });
    }
    if (violation.paymentStatus === "paid") {
      if (violation.razorpayOrderId === orderId) {
        return res.json({ message: "Demo payment already verified", mode: "fake", data: violation });
      }
      return res.status(409).json({ message: "This violation has already been paid" });
    }
    if (violation.razorpayOrderId !== orderId || violation.paymentStatus !== "pending") {
      return res.status(400).json({ message: "Payment order does not match this violation" });
    }

    const fakePaymentId =
      typeof paymentId === "string" && /^fake_pay_[a-f\d]{16}$/i.test(paymentId)
        ? paymentId
        : `fake_pay_${randomBytes(8).toString("hex")}`;

    const updatedViolation = await Violation.findOneAndUpdate(
      { _id: violation._id, paymentStatus: "pending", razorpayOrderId: orderId },
      {
        $set: {
          paymentStatus: "paid",
          razorpayPaymentId: fakePaymentId,
          paidAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );
    if (!updatedViolation) {
      const currentViolation = await Violation.findById(violation._id);
      if (currentViolation?.paymentStatus === "paid" && currentViolation?.razorpayOrderId === orderId) {
        return res.json({ message: "Demo payment already verified", mode: "fake", data: currentViolation });
      }
      return res.status(409).json({ message: "This violation has already been paid" });
    }

    return res.json({ message: "Demo payment verified", mode: "fake", data: updatedViolation });
  } catch (error) {
    console.error("Failed to verify demo payment:", error);
    return res.status(500).json({ message: "Could not verify payment. Please try again." });
  }
};
