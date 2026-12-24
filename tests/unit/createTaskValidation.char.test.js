import { jest, describe, test, expect, beforeEach } from "@jest/globals";

const Task = { findById: jest.fn() };
const TaskValidation = { create: jest.fn() };
const Meeting = { findById: jest.fn() };
jest.unstable_mockModule("../../models/Task.js", () => ({ default: Task }));
jest.unstable_mockModule("../../models/TaskValidation.js", () => ({ default: TaskValidation }));
jest.unstable_mockModule("../../models/Meeting.js", () => ({ default: Meeting }));
const { createTaskValidation } = await import("../../controllers/ValidationController.js");

const project = { companySupervisor: "c1", universitySupervisor: "u1" };
const taskWith = (over = {}, p = project) => ({ _id: "t1", status: "Done", userStory: { sprint: { project: p } }, ...over });
const returns = (task) => Task.findById.mockReturnValue({ populate: async () => task });
const BODY = { taskId: "t1", decision: "VALIDATED" };
const UNI = { userId: "u1", role: "university_supervisor" };
const COMPANY = { userId: "c1", role: "company_supervisor" };

const run = (body, auth = UNI) =>
  new Promise((resolve) => {
    const res = {
      status(code) { this.code = code; return this; },
      json(payload) { resolve({ code: this.code, payload }); },
    };
    createTaskValidation({ body, auth }, res, (err) => resolve({ code: err.statusCode ?? 500, message: err.message }));
  });

beforeEach(() => {
  jest.clearAllMocks();
  returns(taskWith());
  Meeting.findById.mockResolvedValue({ _id: "m1" });
  TaskValidation.create.mockImplementation(async (doc) => doc);
});

describe("createTaskValidation - caractérisation", () => {
  test.each([
    ["taskId absent", { decision: "VALIDATED" }, "taskId and decision are required"],
    ["decision absente", { taskId: "t1" }, "taskId and decision are required"],
    ["decision invalide", { taskId: "t1", decision: "X" }, "decision must be VALIDATED or INVALIDATED"],
    ["réunion + outOfMeeting", { ...BODY, meetingId: "m1", outOfMeeting: true }, "outOfMeeting must be false when meetingId is provided"],
  ])("400 : %s", async (_n, body, message) => {
    expect(await run(body)).toEqual({ code: 400, message });
  });

  test.each([
    ["tâche introuvable", null, 404, "Task not found"],
    ["tâche non terminée", taskWith({ status: "ToDo" }), 400, "Task must be Done before validation"],
    ["sans projet", taskWith({}, null), 500, "Task is not linked to a project"],
  ])("%s", async (_n, task, code, message) => {
    returns(task);
    expect(await run(BODY)).toEqual({ code, message });
  });

  test("500 si la user story est absente", async () => {
    returns(taskWith({ userStory: null }));
    expect((await run(BODY)).code).toBe(500);
  });

  test.each([
    ["company_supervisor", "You are not the company supervisor for this project"],
    ["university_supervisor", "You are not the university supervisor for this project"],
    ["student", "Only company or university supervisors can validate tasks"],
  ])("403 : %s non autorisé", async (role, message) => {
    expect(await run(BODY, { userId: "autre", role })).toEqual({ code: 403, message });
  });

  test.each([["company_supervisor", COMPANY], ["university_supervisor", UNI]])("403 : %s non affecté au projet", async (_r, auth) => {
    returns(taskWith({}, {}));
    expect((await run(BODY, auth)).code).toBe(403);
  });

  test.each([["encadrant entreprise", COMPANY], ["encadrant universitaire", UNI]])("201 hors réunion : %s", async (_n, auth) => {
    const { code, payload } = await run(BODY, auth);
    expect(code).toBe(201);
    expect(payload.data).toMatchObject({ task: "t1", validator: auth.userId, meeting: null, comment: "", outOfMeeting: true });
  });

  test("201 avec réunion et commentaire", async () => {
    const { payload } = await run({ ...BODY, meetingId: "m1", comment: "ok" });
    expect(payload.data).toMatchObject({ meeting: "m1", comment: "ok", outOfMeeting: false });
  });

  test("201 : réunion inexistante enregistrée à null (comportement actuel)", async () => {
    Meeting.findById.mockResolvedValue(null);
    const { code, payload } = await run({ ...BODY, meetingId: "zz" });
    expect(code).toBe(201);
    expect(payload.data).toMatchObject({ meeting: null, outOfMeeting: false });
  });
});
