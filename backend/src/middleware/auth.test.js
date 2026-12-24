import assert from "node:assert/strict";
import test from "node:test";
import {
  requireAdmin,
  requireRegisteredVehicle,
  requireUser,
} from "./auth.js";

const invoke = (middleware, role) => {
  let statusCode;
  let responseBody;
  let continued = false;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };
  middleware({ user: { role } }, response, () => {
    continued = true;
  });
  return { continued, statusCode, responseBody };
};

test("admin-only actions reject regular users", () => {
  const result = invoke(requireAdmin, "user");

  assert.equal(result.continued, false);
  assert.equal(result.statusCode, 403);
});

test("admin-only actions allow administrators", () => {
  assert.equal(invoke(requireAdmin, "admin").continued, true);
});

test("user-only actions reject administrators", () => {
  const result = invoke(requireUser, "admin");

  assert.equal(result.continued, false);
  assert.equal(result.statusCode, 403);
});

test("user-only actions allow regular users", () => {
  assert.equal(invoke(requireUser, "user").continued, true);
});

test("fine and history routes require a registered vehicle", () => {
  const result = invoke(requireRegisteredVehicle, "user");

  assert.equal(result.continued, false);
  assert.equal(result.statusCode, 409);
});

test("registered vehicle accounts can continue to user routes", () => {
  let continued = false;
  requireRegisteredVehicle(
    { user: { vehicle: { vehicleNumber: "UP32AB1234" } } },
    {},
    () => {
      continued = true;
    }
  );

  assert.equal(continued, true);
});
