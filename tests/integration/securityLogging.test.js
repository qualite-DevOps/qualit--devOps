import {
  describe,
  test,
  expect,
  jest,
  beforeAll,
  beforeEach,
  afterEach,
} from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

const findOne = jest.fn();
const findById = jest.fn();
const compare = jest.fn();

jest.unstable_mockModule("../../models/User.js", () => ({
  default: { findOne, findById },
}));

jest.unstable_mockModule("bcrypt", () => ({
  default: { compare, hash: jest.fn() },
}));

let app;
let stdout;
let stderr;

beforeAll(async () => {
  process.env.JWT_SECRET = "secret-de-test-p18";
  const mod = await import("../../app.js");
  app = mod.default;
});

beforeEach(() => {
  findOne.mockReset();
  findById.mockReset();
  compare.mockReset();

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

const allEvents = () =>
  [...stdout, ...stderr]
    .join("")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("{"))
    .map((line) => JSON.parse(line));

const rawOutput = () => [...stdout, ...stderr].join("");

const SECRET_EMAIL = "secret.student@example.com";
const SECRET_PASSWORD = "SuperSecretPassword123!";
const SECRET_TOKEN = "secret-jwt-token-value";

describe("Integration - journalisation de securite (P18)", () => {
  test("auth.login.failure pour un email inconnu, sans secret dans le log", async () => {
    findOne.mockResolvedValue(null);

    const res = await request(app)
      .post("/api/auth/signin")
      .send({ email: SECRET_EMAIL, password: SECRET_PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ status: "error", message: "Invalid credentials" });

    const events = allEvents();
    expect(events).toHaveLength(1);
    const [event] = events;
    expect(event).toMatchObject({
      level: "warn",
      event: "auth.login.failure",
      statusCode: 401,
      method: "POST",
      route: "/api/auth/signin",
    });
    expect(typeof event.requestId).toBe("string");
    expect(event.userId).toBeUndefined();
    expect(new Date(event.timestamp).toISOString()).toBe(event.timestamp);

    const raw = rawOutput();
    expect(raw).not.toContain(SECRET_EMAIL);
    expect(raw).not.toContain(SECRET_PASSWORD);
    expect(raw).not.toContain("password");
  });

  test("auth.login.failure pour un mauvais mot de passe est identique a un email inconnu", async () => {
    findOne.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      role: "student",
      password: "hashed-password",
    });
    compare.mockResolvedValue(false);

    const res = await request(app)
      .post("/api/auth/signin")
      .send({ email: SECRET_EMAIL, password: SECRET_PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ status: "error", message: "Invalid credentials" });

    const events = allEvents();
    expect(events).toHaveLength(1);
    const [event] = events;
    expect(event).toMatchObject({
      level: "warn",
      event: "auth.login.failure",
      statusCode: 401,
      method: "POST",
      route: "/api/auth/signin",
    });
    expect(event.userId).toBeUndefined();

    const raw = rawOutput();
    expect(raw).not.toContain(SECRET_EMAIL);
    expect(raw).not.toContain(SECRET_PASSWORD);
    expect(raw).not.toContain("hashed-password");
  });

  test("auth.login.success apres authentification reussie, sans email ni token", async () => {
    const userId = "507f1f77bcf86cd799439011";
    findOne.mockResolvedValue({
      _id: userId,
      role: "student",
      password: "hashed-password",
    });
    compare.mockResolvedValue(true);

    const res = await request(app)
      .post("/api/auth/signin")
      .send({ email: SECRET_EMAIL, password: SECRET_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(typeof res.body.token).toBe("string");

    const events = allEvents();
    expect(events).toHaveLength(1);
    const [event] = events;
    expect(event).toMatchObject({
      level: "info",
      event: "auth.login.success",
      statusCode: 200,
      method: "POST",
      route: "/api/auth/signin",
      userId,
    });
    expect(typeof event.requestId).toBe("string");

    const raw = rawOutput();
    expect(raw).not.toContain(SECRET_EMAIL);
    expect(raw).not.toContain(SECRET_PASSWORD);
    expect(raw).not.toContain(res.body.token);
    expect(raw).not.toContain("hashed-password");
  });

  test("auth.access.denied pour un 401 sans jeton, route sans query string", async () => {
    const res = await request(app)
      .get(`/api/project?email=${encodeURIComponent(SECRET_EMAIL)}`)
      .set("Cookie", "session=secret-cookie");

    expect(res.status).toBe(401);

    const events = allEvents();
    expect(events).toHaveLength(1);
    const [event] = events;
    expect(event).toMatchObject({
      level: "warn",
      event: "auth.access.denied",
      statusCode: 401,
      method: "GET",
      route: "/api/project",
    });
    expect(typeof event.requestId).toBe("string");
    expect(event.userId).toBeUndefined();

    const raw = rawOutput();
    expect(raw).not.toContain(SECRET_EMAIL);
    expect(raw).not.toContain("secret-cookie");
    expect(raw).not.toContain("email=");
  });

  test("auth.access.denied pour un jeton invalide sans exposer Authorization ni cookie", async () => {
    const res = await request(app)
      .get("/api/project")
      .set("Authorization", `Bearer ${SECRET_TOKEN}`)
      .set("Cookie", "session=secret-cookie");

    expect(res.status).toBe(401);

    const events = allEvents();
    expect(events).toHaveLength(1);
    const [event] = events;
    expect(event).toMatchObject({
      level: "warn",
      event: "auth.access.denied",
      statusCode: 401,
      method: "GET",
      route: "/api/project",
    });

    const raw = rawOutput();
    expect(raw).not.toContain(SECRET_TOKEN);
    expect(raw).not.toContain("Bearer");
    expect(raw).not.toContain("secret-cookie");
    expect(raw).not.toContain("authorization");
  });

  test("auth.access.denied pour un 403 de role avec userId", async () => {
    const supervisorId = "64b7f0c2a1b2c3d4e5f60009";
    findById.mockResolvedValue({
      _id: supervisorId,
      role: "company_supervisor",
    });
    const token = jwt.sign(
      { userId: supervisorId, role: "company_supervisor" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const res = await request(app)
      .get("/api/project")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);

    const events = allEvents();
    expect(events).toHaveLength(1);
    const [event] = events;
    expect(event).toMatchObject({
      level: "warn",
      event: "auth.access.denied",
      statusCode: 403,
      method: "GET",
      route: "/api/project",
      userId: supervisorId,
    });

    const raw = rawOutput();
    expect(raw).not.toContain(token);
  });

  test("aucun evenement auth.access.denied pour une validation 400", async () => {
    const res = await request(app).post("/api/auth/signin").send({});

    expect(res.status).toBe(400);
    expect(allEvents()).toHaveLength(0);
  });
});
