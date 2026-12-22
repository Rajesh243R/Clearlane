import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "crypto";
import { isValidRazorpaySignature } from "./paymentSignature.js";

const secret = "razorpay-test-secret";
const orderId = "order_test123";
const paymentId = "pay_test123";
const signature = createHmac("sha256", secret)
  .update(`${orderId}|${paymentId}`)
  .digest("hex");

test("accepts a valid Razorpay checkout signature", () => {
  assert.equal(
    isValidRazorpaySignature({ orderId, paymentId, signature, secret }),
    true
  );
});

test("rejects incorrect or malformed Razorpay signatures", () => {
  assert.equal(
    isValidRazorpaySignature({ orderId, paymentId, signature: "0".repeat(64), secret }),
    false
  );
  assert.equal(
    isValidRazorpaySignature({ orderId, paymentId, signature: "invalid", secret }),
    false
  );
  assert.equal(
    isValidRazorpaySignature({ orderId: `${orderId}_other`, paymentId, signature, secret }),
    false
  );
});
