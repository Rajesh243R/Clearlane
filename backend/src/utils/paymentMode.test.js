import test from "node:test";
import assert from "node:assert/strict";
import { getPaymentMode } from "./paymentMode.js";

test("allows the fake gateway in development when explicitly selected", () => {
  assert.equal(
    getPaymentMode({
      paymentMode: "fake",
      razorpayConfigured: false,
      nodeEnv: "development",
    }),
    "fake"
  );
});

test("never allows the fake gateway in production", () => {
  assert.equal(
    getPaymentMode({
      paymentMode: "fake",
      razorpayConfigured: true,
      nodeEnv: "production",
    }),
    null
  );
});

test("uses configured Razorpay keys when demo mode is not selected", () => {
  assert.equal(
    getPaymentMode({
      paymentMode: "",
      razorpayConfigured: true,
      nodeEnv: "development",
    }),
    "razorpay"
  );
});

test("does not enable a gateway in production without Razorpay keys", () => {
  assert.equal(
    getPaymentMode({
      paymentMode: "",
      razorpayConfigured: false,
      nodeEnv: "production",
    }),
    null
  );
});
