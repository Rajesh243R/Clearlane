import assert from "node:assert/strict";
import test from "node:test";
import User from "../models/user.model.js";
import { adminLogin } from "./user.controller.js";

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

test("admin access code alone creates an administrator session", async () => {
  const originalAccessCode = process.env.ADMIN_ACCESS_CODE;
  const originalFindOne = User.findOne;
  const testAccessCode = "T3STC0";
  const admin = {
    role: "admin",
    token: null,
    async save() {},
  };
  const query = {
    select() {
      return this;
    },
    sort: async () => admin,
  };
  process.env.ADMIN_ACCESS_CODE = testAccessCode;
  User.findOne = (filter) => {
    assert.deepEqual(filter, { role: "admin" });
    return query;
  };

  try {
    const { response, result } = createResponse();
    await adminLogin(
      { body: { accessCode: testAccessCode } },
      response
    );

    assert.equal(result.statusCode, 200);
    assert.equal(result.body.role, "admin");
    assert.equal(typeof result.body.token, "string");
    assert.equal(admin.token, result.body.token);
  } finally {
    User.findOne = originalFindOne;
    if (originalAccessCode === undefined) {
      delete process.env.ADMIN_ACCESS_CODE;
    } else {
      process.env.ADMIN_ACCESS_CODE = originalAccessCode;
    }
  }
});

test("admin access-code login rejects incorrect codes before account lookup", async () => {
  const originalAccessCode = process.env.ADMIN_ACCESS_CODE;
  const originalFindOne = User.findOne;
  let accountLookupAttempted = false;
  process.env.ADMIN_ACCESS_CODE = "T3STC0";
  User.findOne = () => {
    accountLookupAttempted = true;
    throw new Error("Account lookup should not run for an incorrect code.");
  };

  try {
    const { response, result } = createResponse();
    await adminLogin({ body: { accessCode: "AAAAAA" } }, response);

    assert.equal(result.statusCode, 401);
    assert.equal(accountLookupAttempted, false);
  } finally {
    User.findOne = originalFindOne;
    if (originalAccessCode === undefined) {
      delete process.env.ADMIN_ACCESS_CODE;
    } else {
      process.env.ADMIN_ACCESS_CODE = originalAccessCode;
    }
  }
});
