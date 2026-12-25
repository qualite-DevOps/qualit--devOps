// SC-04 — Tableau de bord etudiant apres creation d'une tache Done.
// Defaut V0 attendu et conserve visible : stats.totalTasks = 0 alors qu'une
// tache Done existe. Aucune correction du code sur cette branche.
// Exécuté par la CI dans le job d'intégration (MONGO_URI_TEST défini).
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

const DB_URI = dedicatedUri("pfe_test_sc_04");
const RUN_ID = `${Date.now()}-${randomBytes(3).toString("hex")}`;
const PASSWORD = `M-${randomBytes(8).toString("hex")}`;

let app;
const api = () => request(app);

async function cleanDb() {
  await mongoose.connect(DB_URI);
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
}

describeWithDb("SC-04 - tableau de bord etudiant", () => {
  beforeAll(async () => {
    await cleanDb();
    await mongoose.connect(DB_URI);
    const module = await import("../../app.js");
    app = module.default;
  });

  afterAll(async () => {
    await mongoose.connection.close();
    await cleanDb();
  });

  test("totalTasks compte la tache Done creee", async () => {
    const roles = {
      university_supervisor: `sc04-univ-${RUN_ID}@example.com`,
      company_supervisor: `sc04-company-${RUN_ID}@example.com`,
      student: `sc04-student-${RUN_ID}@example.com`,
    };
    const signins = {};
    for (const [role, email] of Object.entries(roles)) {
      // Comptes crees en base (encadrants provisionnes, SEC-A2).
      await User.create({
        email,
        password: await bcrypt.hash(PASSWORD, 10),
        role,
      });
      const signin = await api()
        .post("/api/auth/signin")
        .send({ email, password: PASSWORD });
      expect(signin.status).toBe(200);
      signins[role] = { id: signin.body.userId, token: signin.body.token };
    }
    const auth = (token) => ({ Authorization: `Bearer ${token}` });

    const projectResponse = await api()
      .post("/api/project")
      .set(auth(signins.student.token))
      .send({
        title: `Projet SC-04 ${Date.now()}`,
        description: "Projet fictif du scenario SC-04.",
        startDate: "2026-02-01",
        endDate: "2026-12-31",
        universitySupervisor: signins.university_supervisor.id,
        companySupervisor: signins.company_supervisor.id,
      });
    expect(projectResponse.status).toBe(201);
    const project = projectResponse.body?.data?.project;
    expect(project?._id).toBeTruthy();

    const sprintResponse = await api()
      .post(`/api/project/${project._id}/sprint`)
      .set(auth(signins.student.token))
      .send({
        title: "Sprint SC-04",
        description: "Sprint fictif du scenario SC-04.",
        startDate: "2026-02-01",
        endDate: "2026-02-15",
      });
    expect(sprintResponse.status).toBe(201);
    const sprint = sprintResponse.body?.sprint;
    expect(sprint?._id).toBeTruthy();

    const storyResponse = await api()
      .post(`/api/project/sprint/${sprint._id}/userstory`)
      .set(auth(signins.student.token))
      .send({
        nom: `US SC-04 ${Date.now()}`,
        description: "User story fictive du scenario SC-04.",
        priorite: 2,
      });
    expect(storyResponse.status).toBe(201);
    const story = storyResponse.body?.data?.userStory;
    expect(story?._id).toBeTruthy();

    const taskResponse = await api()
      .post(`/tasks/userstory/${story._id}`)
      .set(auth(signins.student.token))
      .send({
        title: `Tache SC-04 ${Date.now()}`,
        description: "Tache fictive du scenario SC-04.",
        estimatedHours: 4,
      });
    expect(taskResponse.status).toBe(201);
    const task = taskResponse.body?.data?.task;
    expect(task?._id).toBeTruthy();

    const update = await api()
      .patch(`/tasks/${task._id}/status`)
      .set(auth(signins.student.token))
      .send({ status: "Done", comment: "Scenario de mesure" });
    expect(update.status).toBe(200);

    const taskRead = await api()
      .get(`/tasks/${task._id}`)
      .set(auth(signins.student.token));
    expect(taskRead.status).toBe(200);
    expect(taskRead.body?.data?.task?.status).toBe("Done");

    const dashboard = await api()
      .get("/api/dashboard")
      .set(auth(signins.student.token));
    expect(dashboard.status).toBe(200);
    expect(dashboard.body?.role).toBe("student");

    // Echec attendu et conserve visible : totalTasks vaut 0 sur le code actuel.
    expect(Number(dashboard.body?.data?.stats?.totalTasks)).toBeGreaterThanOrEqual(1);
  });
});
