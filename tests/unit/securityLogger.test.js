import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
  afterEach,
} from "@jest/globals";
import {
  logSecurityEvent,
  logRequestEvent,
  requestIdMiddleware,
  getRoute,
  getUserId,
} from "../../utils/securityLogger.js";
import globalErrorHandler from "../../middlewares/errorHandler.js";
import AppError from "../../utils/appError.js";

let stdout;
let stderr;

beforeEach(() => {
  stdout = [];
  stderr = [];
  jest
    .spyOn(process.stdout, "write")
    .mockImplementation((chunk) => {
      stdout.push(String(chunk));
      return true;
    });
  jest
    .spyOn(process.stderr, "write")
    .mockImplementation((chunk) => {
      stderr.push(String(chunk));
      return true;
    });
});

afterEach(() => {
  process.stdout.write.mockRestore();
  process.stderr.write.mockRestore();
});

const makeReq = (overrides = {}) => ({
  requestId: "req-1",
  method: "POST",
  originalUrl: "/api/auth/signin?email=secret@example.com",
  headers: {},
  body: {},
  ...overrides,
});

const makeRes = () => {
  const res = {
    status: jest.fn(() => res),
    json: jest.fn(() => res),
  };
  return res;
};

describe("securityLogger (P18)", () => {
  test("ecrit un evenement JSON sur stdout avec timestamp ISO 8601", () => {
    logSecurityEvent({
      event: "auth.login.success",
      level: "info",
      statusCode: 200,
      requestId: "req-1",
      method: "post",
      route: "/api/auth/signin",
      userId: "u1",
    });

    expect(stdout).toHaveLength(1);
    expect(stderr).toHaveLength(0);
    const entry = JSON.parse(stdout[0]);
    expect(entry).toEqual({
      timestamp: entry.timestamp,
      level: "info",
      event: "auth.login.success",
      statusCode: 200,
      requestId: "req-1",
      method: "POST",
      route: "/api/auth/signin",
      userId: "u1",
    });
    expect(new Date(entry.timestamp).toISOString()).toBe(entry.timestamp);
  });

  test("ecrit les evenements de niveau error sur stderr", () => {
    logSecurityEvent({
      event: "security.request.error",
      level: "error",
      statusCode: 500,
      errorName: "Error",
    });

    expect(stdout).toHaveLength(0);
    expect(stderr).toHaveLength(1);
    expect(JSON.parse(stderr[0])).toMatchObject({
      level: "error",
      event: "security.request.error",
      statusCode: 500,
    });
  });

  test("ignore les champs sensibles passes en plus", () => {
    logSecurityEvent({
      event: "auth.login.failure",
      level: "warn",
      statusCode: 401,
      email: "secret@example.com",
      password: "SuperSecret123!",
      token: "jwt-token-value",
      authorization: "Bearer jwt-token-value",
      cookie: "session=abc",
      body: { email: "secret@example.com" },
    });

    expect(stdout).toHaveLength(1);
    expect(stdout[0]).not.toContain("secret@example.com");
    expect(stdout[0]).not.toContain("SuperSecret123!");
    expect(stdout[0]).not.toContain("jwt-token-value");
    expect(stdout[0]).not.toContain("session=abc");
    expect(stdout[0]).not.toContain("Authorization");
  });

  test("neutralise les retours a la ligne pour eviter l'injection de lignes", () => {
    logSecurityEvent({
      event: "auth.access.denied",
      route: "/api/project\n{\"event\":\"fake\"}",
    });

    expect(stdout).toHaveLength(1);
    expect(stdout[0].trim().split("\n")).toHaveLength(1);
    expect(JSON.parse(stdout[0]).route).not.toContain("\n");
  });

  test("requestIdMiddleware attribue un identifiant unique par requete", () => {
    const req = {};
    const next = jest.fn();

    requestIdMiddleware(req, {}, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(typeof req.requestId).toBe("string");
    expect(req.requestId.length).toBeGreaterThan(0);

    const other = {};
    requestIdMiddleware(other, {}, () => {});
    expect(other.requestId).not.toBe(req.requestId);
  });

  test("getRoute retire la query string et le fragment", () => {
    expect(getRoute({ originalUrl: "/api/project?email=a@b.c" })).toBe(
      "/api/project"
    );
    expect(getRoute({ url: "/api/auth/signin#top" })).toBe("/api/auth/signin");
    expect(getRoute({})).toBeUndefined();
  });

  test("getUserId ne retient que req.auth.userId", () => {
    expect(getUserId({ auth: { userId: "u1" } })).toBe("u1");
    expect(getUserId({ body: { email: "a@b.c" } })).toBeUndefined();
  });

  test("logRequestEvent construit le contexte sans query ni en-tetes", () => {
    const req = makeReq({
      auth: { userId: "u1", role: "student" },
      headers: {
        authorization: "Bearer secret-token",
        cookie: "session=abc",
      },
    });

    logRequestEvent(req, {
      event: "auth.access.denied",
      level: "warn",
      statusCode: 403,
    });

    const entry = JSON.parse(stdout[0]);
    expect(entry).toMatchObject({
      event: "auth.access.denied",
      level: "warn",
      statusCode: 403,
      requestId: "req-1",
      method: "POST",
      route: "/api/auth/signin",
      userId: "u1",
    });
    expect(stdout[0]).not.toContain("secret@example.com");
    expect(stdout[0]).not.toContain("secret-token");
    expect(stdout[0]).not.toContain("session=abc");
  });
});

describe("globalErrorHandler - journalisation securisee (P18)", () => {
  test("journalise security.request.error pour une erreur 5xx sans details internes", () => {
    const req = makeReq({
      method: "GET",
      originalUrl: "/api/project?token=secret-token",
      auth: { userId: "u1" },
      headers: { authorization: "Bearer secret-token", cookie: "session=abc" },
      body: { password: "SuperSecret123!" },
    });

    globalErrorHandler(new Error("internal-detail-secret"), req, makeRes(), () => {});

    expect(stdout).toHaveLength(0);
    expect(stderr).toHaveLength(1);
    const entry = JSON.parse(stderr[0]);
    expect(entry).toMatchObject({
      level: "error",
      event: "security.request.error",
      statusCode: 500,
      requestId: "req-1",
      method: "GET",
      route: "/api/project",
      userId: "u1",
    });
    expect(stderr[0]).not.toContain("internal-detail-secret");
    expect(stderr[0]).not.toContain("secret-token");
    expect(stderr[0]).not.toContain("session=abc");
    expect(stderr[0]).not.toContain("SuperSecret123!");
    expect(stderr[0]).not.toContain("stack");
  });

  test.each([400, 401, 403, 404])(
    "ne journalise pas security.request.error pour un statut %s",
    (statusCode) => {
      globalErrorHandler(
        new AppError("client error", statusCode),
        makeReq(),
        makeRes(),
        () => {}
      );

      expect(stderr).toHaveLength(0);
    }
  );
});
