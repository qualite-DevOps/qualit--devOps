import request from "supertest";
import mongoose from "mongoose";
import app from "../../app.js";

const setReadyState = (value) => {
  Object.defineProperty(mongoose.connection, "readyState", {
    value,
    configurable: true,
  });
};

afterEach(() => {
  delete mongoose.connection.readyState;
});

describe("Integration - GET /health", () => {
  test("base connectee -> 200 { status: 'ok' }", async () => {
    setReadyState(1);

    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("base non connectee -> 503 { status: 'unavailable' } sans information interne", async () => {
    setReadyState(0);

    const res = await request(app).get("/health");

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "unavailable" });
    expect(JSON.stringify(res.body)).not.toMatch(/mongo|error|stack|host/i);
  });
});
