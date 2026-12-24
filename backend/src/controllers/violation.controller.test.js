import assert from "node:assert/strict";
import test from "node:test";
import Violation from "../models/violation.model.js";
import { lookupViolationsByVehicle } from "./violation.controller.js";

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

test("vehicle fine lookup validates the number and searches matching plate formats", async () => {
  const originalFind = Violation.find;
  const records = [{ vehicleNumber: "KA46FJ4455", fineAmount: 1000 }];
  let filter;
  let projection;
  Violation.find = (query, fields) => {
    filter = query;
    projection = fields;
    return {
      sort: async (sortOrder) => {
        assert.deepEqual(sortOrder, { detectedAt: -1 });
        return records;
      },
    };
  };

  try {
    const { response, result } = createResponse();
    await lookupViolationsByVehicle(
      { body: { vehicleNumber: "ka 46-fj 4455" } },
      response
    );

    assert.equal(result.statusCode, undefined);
    assert.equal(result.body.data, records);
    assert.equal(filter.vehicleNumber.test("KA 46-FJ 4455"), true);
    assert.equal(filter.vehicleNumber.test("DL8CA1234"), false);
    assert.equal(projection.includes("imageUrl"), false);
    assert.equal(projection.includes("user"), false);
  } finally {
    Violation.find = originalFind;
  }
});

test("vehicle fine lookup rejects invalid numbers without querying records", async () => {
  const originalFind = Violation.find;
  Violation.find = () => {
    throw new Error("Invalid vehicle numbers must not be queried.");
  };

  try {
    const { response, result } = createResponse();
    await lookupViolationsByVehicle(
      { body: { vehicleNumber: "!!!" } },
      response
    );

    assert.equal(result.statusCode, 400);
    assert.equal(result.body.data, undefined);
  } finally {
    Violation.find = originalFind;
  }
});
