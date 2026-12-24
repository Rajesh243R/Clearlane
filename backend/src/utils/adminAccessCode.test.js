import assert from "node:assert/strict";
import test from "node:test";
import { isAdminAccessCodeValid } from "./adminAccessCode.js";

test("accepts the configured admin access code", () => {
  assert.equal(
    isAdminAccessCodeValid("correct-admin-code", "correct-admin-code"),
    true
  );
});

test("rejects incorrect or missing admin access codes", () => {
  assert.equal(
    isAdminAccessCodeValid("incorrect-code", "correct-admin-code"),
    false
  );
  assert.equal(isAdminAccessCodeValid("", "correct-admin-code"), false);
  assert.equal(isAdminAccessCodeValid("correct-admin-code", ""), false);
});
