import { describe, test, expect, jest, afterEach } from "@jest/globals";
import mongoose from "mongoose";
import { healthCheck } from "../../controllers/healthController.js";

const runHealthCheck = () =>
  new Promise((resolve) => {
    let statusCode = 200;
    const res = {
      status: jest.fn((code) => {
        statusCode = code;
        return res;
      }),
      json: jest.fn((payload) => resolve({ statusCode, body: payload })),
    };

    healthCheck({}, res);
  });

const setReadyState = (value) => {
  Object.defineProperty(mongoose.connection, "readyState", {
    value,
    configurable: true,
  });
};

afterEach(() => {
  delete mongoose.connection.readyState;
});

describe("healthCheck", () => {
  test("readyState = 1 -> 200 et { status: 'ok' }", async () => {
    setReadyState(1);

    const { statusCode, body } = await runHealthCheck();

    expect(statusCode).toBe(200);
    expect(body).toEqual({ status: "ok" });
  });

  test.each([0, 2, 3])(
    "readyState = %i -> 503 et { status: 'unavailable' }",
    async (readyState) => {
      setReadyState(readyState);

      const { statusCode, body } = await runHealthCheck();

      expect(statusCode).toBe(503);
      expect(body).toEqual({ status: "unavailable" });
    }
  );
});
