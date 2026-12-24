import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidVehicleNumber,
  normalizeVehicleNumber,
  vehicleNumberPattern,
} from "./vehicleNumber.js";

test("normalizes a vehicle number for storage and matching", () => {
  assert.equal(normalizeVehicleNumber(" up32-ab 1234 "), "UP32AB1234");
});

test("accepts valid alphanumeric vehicle numbers only", () => {
  assert.equal(isValidVehicleNumber("UP32 AB 1234"), true);
  assert.equal(isValidVehicleNumber("UP/32"), false);
});

test("matches legacy plate spacing and hyphenation", () => {
  assert.equal(vehicleNumberPattern("UP32AB1234").test("UP32 AB-1234"), true);
});
