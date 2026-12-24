import { randomBytes } from "crypto";
import Razorpay from "razorpay";
import Violation from "../models/violation.model.js";
import { isValidRazorpaySignature } from "../utils/paymentSignature.js";
import { getPaymentMode as selectPaymentMode } from "../utils/paymentMode.js";
import { userViolationFilter } from "../utils/violationAccess.js";

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId?.startsWith("rzp_test_") || !keySecret) return null;
  return {
    keyId,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
  };
};

const isFakeOrderId = (id) => typeof id === "string" && id.startsWith("fake_order_");

const getPaymentMode = () => selectPaymentMode({
  paymentMode: process.env.PAYMENT_MODE,
  razorpayConfigured: Boolean(getRazorpay()),
  nodeEnv: process.env.NODE_ENV,
});

const paymentUnavailableMessage = () => {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.PAYMENT_MODE?.trim().toLowerCase() === "fake"
  ) {
    return "Demo payments are disabled in production. Configure Razorpay test keys and set PAYMENT_MODE=razorpay.";
  }
  return "Online payments are not configured. Add Razorpay test keys to backend/.env or set PAYMENT_MODE=fake for development.";
};

const getViolationForPayment = async (id, user) => {
  if (!/^[a-f\d]{24}$/i.test(id || "")) return null;
  const filters = [{ user: user._id }];
  const vehiclePattern = vehicleNumberPattern(user.vehicle?.vehicleNumber);
  if (vehiclePattern) {
    filters.push({ user: null, vehicleNumber: vehiclePattern });
  }
  return Violation.findOne({ _id: id, $or: filters });
};

export const createViolationPaymentOrder = async (req, res) => {
  const mode = getPaymentMode();
  if (!mode) {
    return res.status(503).json({ message: paymentUnavailableMessage() });
  }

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

    if (mode === "fake") {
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
    }

    const razorpay = getRazorpay();
    if (
      violation.paymentStatus === "pending" &&
      violation.razorpayOrderId &&
      !isFakeOrderId(violation.razorpayOrderId)
    ) {
      const existingOrder = await razorpay.client.orders.fetch(violation.razorpayOrderId);
      if (
        ["created", "attempted"].includes(existingOrder.status) &&
        existingOrder.amount === violation.fineAmount * 100 &&
        existingOrder.currency === "INR"
      ) {
        return res.json({
          mode: "razorpay",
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
          const paidTimestamp = Number(capturedPayment.captured_at ?? capturedPayment.created_at);
          violation.paymentStatus = "paid";
          violation.razorpayPaymentId = capturedPayment.id;
          violation.paidAt = Number.isFinite(paidTimestamp) && paidTimestamp > 0
            ? new Date(paidTimestamp * 1000)
            : new Date();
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
      mode: "razorpay",
      keyId: razorpay.keyId,
      order,
      vehicleNumber: violation.vehicleNumber,
    });
  } catch (error) {
    console.error("Failed to create payment order:", error);
    return res.status(500).json({ message: "Could not start payment. Please try again." });
  }
};

export const verifyViolationPayment = async (req, res) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } =
    req.body || {};

  if (isFakeOrderId(orderId)) {
    if (getPaymentMode() !== "fake") {
      return res.status(403).json({ message: "Demo payment gateway is disabled" });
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
  }

  const razorpay = getRazorpay();
  if (!razorpay) {
    return res.status(503).json({ message: paymentUnavailableMessage() });
  }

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
    const violation = await getViolationForPayment(req.params.id, req.user);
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
      { returnDocument: "after" }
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
