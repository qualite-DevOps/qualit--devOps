// REL-MAT-01 — Créer puis relire avec persistance après redémarrage.
// Exécuté par la CI dans le job d'intégration (MONGO_URI_TEST défini).
// Sans MONGO_URI_TEST, la suite est ignorée (job tests unitaires).
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, test, expect, beforeAll, afterAll, jest } from "@jest/globals";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import request from "supertest";
import User from "../../models/User.js";

jest.setTimeout(40000);

const describeWithDb = process.env.MONGO_URI_TEST ? describe : describe.skip;
const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  ".."
);
const PORT = 5198;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const JWT_SECRET =
  process.env.JWT_SECRET || "test-secret";
const RUN_ID = `${Date.now()}-${randomBytes(3).toString("hex")}`;
const PASSWORD = `M-${randomBytes(8).toString("hex")}`;

function dedicatedUri(name) {
  const url = new URL(process.env.MONGO_URI_TEST);
  url.pathname = `/${name}`;
  return url.toString();
}

const DB_URI = dedicatedUri("pfe_test_rel_mat_01");

let server = null;

function portIsListening() {
  return new Promise((resolve) => {
    const socket = net.connect(PORT, "127.0.0.1");
    const done = (value) => {
      socket.destroy();
      resolve(value);
    };
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
    socket.setTimeout(800, () => done(false));
  });
}

async function startServer() {
  if (await portIsListening()) {
    throw new Error(`Port ${PORT} deja utilise.`);
  }
  const child = spawn(process.execPath, ["server.js"], {
    cwd: REPO_ROOT,
    env: {
      ...process.env,
      PORT: String(PORT),
      DATABASE_URL: DB_URI,
      JWT_SECRET,
      NODE_ENV: "test",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let logs = "";
  child.stdout.on("data", (chunk) => (logs += chunk.toString()));
  child.stderr.on("data", (chunk) => (logs += chunk.toString()));
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`Serveur arrete au demarrage : ${logs.slice(-2000)}`);
    }
    try {
      const response = await fetch(`${BASE_URL}/`);
      if (response.status === 200) {
        server = child;
        return;
      }
    } catch {
      // Le serveur n'ecoute pas encore.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  child.kill("SIGKILL");
  throw new Error(`Serveur non pret en 15 s : ${logs.slice(-2000)}`);
}

async function stopServer() {
  if (!server) return;
  const child = server;
  server = null;
  if (child.exitCode !== null || child.signalCode !== null) return;
  child.kill("SIGTERM");
  const deadline = Date.now() + 5000;
  while (
    child.exitCode === null &&
    child.signalCode === null &&
    Date.now() < deadline
  ) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  if (child.exitCode === null && child.signalCode === null) {
    child.kill("SIGKILL");
  }
  const freeDeadline = Date.now() + 3000;
  while ((await portIsListening()) && Date.now() < freeDeadline) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

async function cleanDb() {
  await mongoose.connect(DB_URI);
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
}

async function provisionUser({ email, password, role }) {
  const hashedPassword = await bcrypt.hash(password, 10);
  return User.create({ email, password: hashedPassword, role });
}

function account(role, suffix) {
  return {
    email: `rel-mat-01-${role}-${RUN_ID}-${suffix}@example.com`,
    password: PASSWORD,
    role,
  };
}

describeWithDb("REL-MAT-01 - creer puis relire avec persistance", () => {
  const steps = [];

  beforeAll(async () => {
    await cleanDb();
    await mongoose.connect(DB_URI);
    await startServer();
  });

  afterAll(async () => {
    await stopServer();
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  test("scenario complet : inscription, connexion, projet, redemarrage, relecture", async () => {
    const record = (nom, attendu, obtenu) => {
      steps.push({ nom, attendu, obtenu, ok: attendu === obtenu });
      expect({ nom, obtenu }).toEqual({ nom, obtenu: attendu });
    };

    const university = account("university_supervisor", "u");
    const company = account("company_supervisor", "c");
    const student = account("student", "s");
    const title = `Projet REL-MAT-01 ${Date.now()}`;

    // Les encadrants sont provisionnes en base (pas d'auto-attribution par
    // l'API, correctif SEC-A2) ; l'etudiant passe par l'inscription publique.
    await provisionUser(university);
    await provisionUser(company);
    record(
      "Inscription etudiant",
      201,
      (await request(BASE_URL).post("/api/auth/signup").send(student)).status
    );

    const universitySignin = await request(BASE_URL)
      .post("/api/auth/signin")
      .send({ email: university.email, password: university.password });
    record("Connexion encadrant universitaire", 200, universitySignin.status);
    const companySignin = await request(BASE_URL)
      .post("/api/auth/signin")
      .send({ email: company.email, password: company.password });
    record("Connexion encadrant entreprise", 200, companySignin.status);
    const studentSignin = await request(BASE_URL)
      .post("/api/auth/signin")
      .send({ email: student.email, password: student.password });
    record("Connexion etudiant", 200, studentSignin.status);

    const universityId = universitySignin.body.userId;
    const companyId = companySignin.body.userId;
    const companyToken = companySignin.body.token;
    const studentToken = studentSignin.body.token;
    expect(universityId).toBeTruthy();
    expect(companyId).toBeTruthy();
    expect(studentToken).toBeTruthy();

    const creation = await request(BASE_URL)
      .post("/api/project")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        title,
        description: "Projet cree par le test REL-MAT-01.",
        startDate: "2026-01-01",
        endDate: "2026-12-31",
        universitySupervisor: universityId,
        companySupervisor: companyId,
      });
    record("Creation du projet", 201, creation.status);
    const projectId = creation.body?.data?.project?._id;
    expect(projectId).toBeTruthy();

    const before = await request(BASE_URL)
      .get("/api/project")
      .set("Authorization", `Bearer ${studentToken}`);
    record("GET /api/project avant redemarrage", 200, before.status);
    expect(before.body?.data?.project?.title).toBe(title);

    await stopServer();
    await startServer();

    const after = await request(BASE_URL)
      .get("/api/project")
      .set("Authorization", `Bearer ${studentToken}`);
    record("GET /api/project apres redemarrage", 200, after.status);

    const persisted =
      String(after.body?.data?.project?._id) === String(projectId) &&
      after.body?.data?.project?.title === title;
    expect({
      etape: "persistance apres redemarrage",
      ok: persisted,
    }).toEqual({ etape: "persistance apres redemarrage", ok: true });

    const supervisorRead = await request(BASE_URL)
      .get("/api/project/supervisor/all")
      .set("Authorization", `Bearer ${companyToken}`);
    record("GET /api/project/supervisor/all apres redemarrage", 200, supervisorRead.status);
    const projects = supervisorRead.body?.data?.projects || [];
    expect(
      projects.some((project) => String(project._id) === String(projectId))
    ).toBe(true);

    expect(steps.every((step) => step.ok)).toBe(true);
  });
});
