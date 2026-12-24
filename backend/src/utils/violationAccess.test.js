import assert from "node:assert/strict";
import test from "node:test";
import { userViolationFilter } from "./violationAccess.js";

test("limits user history to linked records and unlinked legacy records for their vehicle", () => {
  const userId = "user-id";
  const filter = userViolationFilter({
    _id: userId,
    vehicle: { vehicleNumber: "UP32 AB 1234" },
  });

  assert.equal(filter.$or.length, 2);
  assert.deepEqual(filter.$or[0], { user: userId });
  assert.equal(filter.$or[1].user, null);
  assert.equal(filter.$or[1].vehicleNumber.test("UP32-AB1234"), true);
  assert.equal(filter.$or[1].vehicleNumber.test("DL8CA1234"), false);
});

test("limits history to linked records when the account has no vehicle", () => {
  const filter = userViolationFilter({ _id: "user-id" });

  assert.deepEqual(filter, { $or: [{ user: "user-id" }] });
});
