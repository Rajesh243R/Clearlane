import assert from "node:assert/strict";
import test from "node:test";
import { assessViolations } from "./violationRules.js";

test("sums all applicable automatic and selected fines", () => {
  const result = assessViolations({
    vehicleType: "bike",
    speed: 95,
    signalJumped: true,
    helmetWorn: false,
    additionalViolations: ["no-seat-belt", "using-mobile-while-driving"],
  });

  assert.deepEqual(result.violationTypes, [
    "Overspeeding",
    "Signal Jumping",
    "No Helmet",
    "No Seat Belt",
    "Using Mobile While Driving",
  ]);
  assert.equal(result.fineAmount, 9500);
});

test("rejects unknown violation identifiers", () => {
  assert.throws(
    () => assessViolations({ additionalViolations: ["unrecognized"] }),
    /Unsupported violation type/
  );
});

test("does not charge twice for a repeated selected violation", () => {
  const result = assessViolations({
    additionalViolations: ["no-seat-belt", "no-seat-belt"],
  });

  assert.deepEqual(result.violationTypes, ["No Seat Belt"]);
  assert.equal(result.fineAmount, 1000);
});
