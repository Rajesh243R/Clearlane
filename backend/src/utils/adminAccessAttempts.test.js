import assert from "node:assert/strict";
import test from "node:test";
import {
  clearAdminAccessFailures,
  getAdminAccessLockoutMs,
  recordAdminAccessFailure,
} from "./adminAccessAttempts.js";

test("locks an address after five failed codes and clears expired lockouts", () => {
  const clientKey = "rate-limit-test";
  const now = 1_000;
  clearAdminAccessFailures(clientKey);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    recordAdminAccessFailure(clientKey, now);
  }

  assert.equal(getAdminAccessLockoutMs(clientKey, now), 15 * 60 * 1000);
  assert.equal(getAdminAccessLockoutMs(clientKey, now + 15 * 60 * 1000), 0);
});

test("a valid sign-in can clear failed attempts", () => {
  const clientKey = "successful-login-test";
  recordAdminAccessFailure(clientKey, 1_000);
  clearAdminAccessFailures(clientKey);

  assert.equal(getAdminAccessLockoutMs(clientKey, 1_000), 0);
});
