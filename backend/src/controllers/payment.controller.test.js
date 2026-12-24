import assert from "node:assert/strict";
import test from "node:test";
import Violation from "../models/violation.model.js";
import {
  createViolationPaymentOrder,
  verifyViolationPayment,
} from "./payment.controller.js";

const createResponse = () => {
  const result = {};
  const response = {
    status(statusCode) {
      result.statusCode = statusCode;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };
  return { response, result };
};

test("createViolationPaymentOrder scopes lookup to the user and creates a fake order", async () => {
  const originalFindOne = Violation.findOne;
  const originalNodeEnv = process.env.NODE_ENV;

  const violationId = "507f1f77bcf86cd799439011";
  const user = {
    _id: "user-123",
    vehicle: { vehicleNumber: "UP32AB1234" },
  };
  const violation = {
    _id: violationId,
    vehicleNumber: "UP32AB1234",
    fineAmount: 1000,
    paymentStatus: "unpaid",
    razorpayOrderId: "",
    razorpayPaymentId: "",
    paidAt: null,
    async save() {},
  };

  process.env.NODE_ENV = "production";
  Violation.findOne = async (filter) => {
    assert.equal(filter._id, violationId);
    assert.equal(Array.isArray(filter.$or), true);
    assert.deepEqual(filter.$or[0], { user: user._id });
    assert.equal(filter.$or[1].user, null);
    assert.equal(filter.$or[1].vehicleNumber.test("UP32 AB-1234"), true);
    return violation;
  };

  try {
    const { response, result } = createResponse();
    await createViolationPaymentOrder(
      { params: { id: violationId }, user },
      response
    );

    assert.equal(result.statusCode, 201);
    assert.equal(result.body.mode, "fake");
    assert.equal(result.body.order.amount, 100000);
    assert.equal(violation.paymentStatus, "pending");
  } finally {
    Violation.findOne = originalFindOne;
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  }
});

test("verifyViolationPayment marks a matching fake order as paid", async () => {
  const originalFindOne = Violation.findOne;
  const originalFindOneAndUpdate = Violation.findOneAndUpdate;
  const originalNodeEnv = process.env.NODE_ENV;

  const violationId = "507f1f77bcf86cd799439011";
  const orderId = "fake_order_0123456789abcdef";
  const user = {
    _id: "user-123",
    vehicle: { vehicleNumber: "UP32AB1234" },
  };
  const violation = {
    _id: violationId,
    vehicleNumber: "UP32AB1234",
    fineAmount: 1000,
    paymentStatus: "pending",
    razorpayOrderId: orderId,
  };

  process.env.NODE_ENV = "production";
  Violation.findOne = async () => violation;
  Violation.findOneAndUpdate = async (filter, update) => {
    assert.equal(filter._id, violationId);
    assert.equal(filter.paymentStatus, "pending");
    assert.equal(filter.razorpayOrderId, orderId);
    return { ...violation, ...update.$set };
  };

  try {
    const { response, result } = createResponse();
    await verifyViolationPayment(
      {
        params: { id: violationId },
        user,
        body: { razorpay_order_id: orderId },
      },
      response
    );

    assert.equal(result.body.mode, "fake");
    assert.equal(result.body.data.paymentStatus, "paid");
  } finally {
    Violation.findOne = originalFindOne;
    Violation.findOneAndUpdate = originalFindOneAndUpdate;
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  }
});

test("verifyViolationPayment rejects non-fake order IDs", async () => {
  const { response, result } = createResponse();
  await verifyViolationPayment(
    {
      params: { id: "507f1f77bcf86cd799439011" },
      user: { _id: "user-123" },
      body: { razorpay_order_id: "order_real123" },
    },
    response
  );

  assert.equal(result.statusCode, 400);
  assert.equal(result.body.message, "Invalid payment order");
});
