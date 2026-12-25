// REL-TF-01 — Erreurs fonctionnelles : 10 cas.
// Exécuté par la CI dans le job d'intégration (MONGO_URI_TEST défini).
// Les erreurs JWT sont exclues (mesurées par SEC-A1).
import { describe, test, expect, beforeAll, afterAll, jest } from "@jest/globals";
import { randomBytes } from "node:crypto";
import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../../models/User.js";

jest.setTimeout(30000);

process.env.JWT_SECRET =
  process.env.JWT_SECRET || "test-secret";

const describeWithDb = process.env.MONGO_URI_TEST ? describe : describe.skip;

function dedicatedUri(name) {
  const url = new URL(process.env.MONGO_URI_TEST);
  url.pathname = `/${name}`;
  return url.toString();
}

const DB_URI = dedicatedUri("pfe_test_rel_tf_01");
const RUN_ID = `${Date.now()}-${randomBytes(3).toString("hex")}`;
const PASSWORD = `M-${randomBytes(8).toString("hex")}`;
const ABSENT_ID = "64b000000000000000000000";

let app;
let studentToken;
let supervisorToken;

const api = () => request(app);

async function cleanDb() {
  await mongoose.connect(DB_URI);
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
}

describeWithDb("REL-TF-01 - erreurs fonctionnelles", () => {
  beforeAll(async () => {
    await cleanDb();
    await mongoose.connect(DB_URI);
    const module = await import("../../app.js");
    app = module.default;

    const student = {
      email: `rel-tf-01-student-${RUN_ID}@example.com`,
      password: PASSWORD,
      role: "student",
    };
    const supervisor = {
      email: `rel-tf-01-supervisor-${RUN_ID}@example.com`,
      password: PASSWORD,
      role: "company_supervisor",
    };
    expect((await api().post("/api/auth/signup").send(student)).status).toBe(201);
    // Encadrant provisionne en base (l'API refuse l'auto-attribution, SEC-A2).
    await User.create({
      email: supervisor.email,
      password: await bcrypt.hash(supervisor.password, 10),
      role: supervisor.role,
    });
    const studentSignin = await api()
      .post("/api/auth/signin")
      .send({ email: student.email, password: student.password });
    expect(studentSignin.status).toBe(200);
    const supervisorSignin = await api()
      .post("/api/auth/signin")
      .send({ email: supervisor.email, password: supervisor.password });
    expect(supervisorSignin.status).toBe(200);
    studentToken = studentSignin.body.token;
    supervisorToken = supervisorSignin.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.close();
    await cleanDb();
  });

  async function expectControlledError(response, expectedStatus) {
    expect(response.status).toBe(expectedStatus);
    expect(response.status).toBeLessThan(500);
    const health = await api().get("/");
    expect(health.status).toBe(200);
  }

  const cases = [
    {
      nom: "1. POST /api/auth/signup - corps invalide (Zod)",
      expected: 400,
      call: () =>
        api()
          .post("/api/auth/signup")
          .send({ email: "pas-un-email", password: "123", role: "student" }),
    },
    {
      nom: "2. POST /api/project - corps invalide (Zod)",
      expected: 400,
      call: () =>
        api()
          .post("/api/project")
          .set("Authorization", `Bearer ${studentToken}`)
          .send({ title: "ab", description: "court" }),
    },
    {
      nom: "3. POST /api/project - dates incoherentes (Zod)",
      expected: 400,
      call: () =>
        api()
          .post("/api/project")
          .set("Authorization", `Bearer ${studentToken}`)
          .send({
            title: "Projet dates incoherentes",
            description: "Description suffisamment longue pour le schema.",
            startDate: "2026-12-31",
            endDate: "2026-01-01",
            universitySupervisor: ABSENT_ID,
            companySupervisor: ABSENT_ID,
          }),
    },
    {
      nom: "4. GET /api/project/:id - identifiant inexistant",
      expected: 404,
      call: () =>
        api()
          .get(`/api/project/${ABSENT_ID}`)
          .set("Authorization", `Bearer ${supervisorToken}`),
    },
    {
      nom: "5. GET /api/project/pas-un-id - identifiant mal forme",
      expected: 400,
      call: () =>
        api()
          .get("/api/project/pas-un-id")
          .set("Authorization", `Bearer ${supervisorToken}`),
    },
    {
      nom: "6. POST /api/auth/signin - JSON incorrect",
      expected: 400,
      call: () =>
        api()
          .post("/api/auth/signin")
          .set("Content-Type", "application/json")
          .send('{"email":'),
    },
    {
      nom: "7. GET /tasks/pas-un-id - identifiant mal forme",
      expected: 400,
      call: () =>
        api()
          .get("/tasks/pas-un-id")
          .set("Authorization", `Bearer ${studentToken}`),
    },
    {
      nom: "8. GET /tasks/:id - identifiant inexistant",
      expected: 404,
      call: () =>
        api()
          .get(`/tasks/${ABSENT_ID}`)
          .set("Authorization", `Bearer ${studentToken}`),
    },
    {
      nom: "9. PATCH /tasks/:id/status - statut invalide",
      expected: 400,
      call: () =>
        api()
          .patch(`/tasks/${ABSENT_ID}/status`)
          .set("Authorization", `Bearer ${studentToken}`)
          .send({ status: "Archive" }),
    },
    {
      nom: "10. POST /meetings - corps vide (Mongoose)",
      expected: 400,
      call: () =>
        api()
          .post("/meetings")
          .set("Authorization", `Bearer ${studentToken}`)
          .send({}),
    },
  ];

  test.each(cases)("$nom -> $expected", async ({ expected, call }) => {
    const response = await call();
    await expectControlledError(response, expected);
  });
});
