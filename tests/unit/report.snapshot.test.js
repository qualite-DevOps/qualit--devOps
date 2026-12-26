import { jest, describe, test, expect, beforeAll, afterAll } from "@jest/globals";

const writeFileSync = jest.fn();
const Sprint = { findOne: jest.fn() };
const Project = { findById: jest.fn() };
const ReportHTML = { create: jest.fn(async (d) => d) };

jest.unstable_mockModule("fs", () => ({
  default: { existsSync: () => true, mkdirSync: jest.fn(), writeFileSync },
}));
jest.unstable_mockModule("../../models/Sprint.js", () => ({ default: Sprint }));
jest.unstable_mockModule("../../models/Project.js", () => ({ default: Project }));
jest.unstable_mockModule("../../models/reportHTML.model.js", () => ({ ReportHTML }));
jest.unstable_mockModule("../../models/reportVersion.model.js", () => ({ ReportVersion: {} }));
const { generateSprintReport, generateGlobalReport } = await import("../../utils/report.js");

const story = {
  nom: "US1", description: "desc", priorite: 2, status: "done",
  tasks: ["Done", "InProgress", "ToDo", "Standby"].map((status) => ({ status })),
};
const sprint = {
  title: "Sprint 1", description: "But", status: "completed",
  startDate: "2026-01-01", endDate: "2026-01-15", userStories: [story],
};
const project = {
  title: "PFE", description: "Projet", startDate: "2026-01-01", endDate: "2026-06-01",
  sprints: [sprint, { ...sprint, status: "in progress", userStories: [] }],
};

describe("rapports HTML - instantanés", () => {
  beforeAll(() => jest.useFakeTimers({ now: new Date("2026-02-01T10:00:00Z") }));
  afterAll(() => jest.useRealTimers());

  test("rapport sprint", async () => {
    Sprint.findOne.mockReturnValue({ populate: async () => sprint });
    await generateSprintReport("p1", "s1");
    expect(writeFileSync.mock.lastCall[1]).toMatchSnapshot();
  });

  test("rapport global", async () => {
    Project.findById.mockReturnValue({ populate: () => ({ lean: async () => project }) });
    await generateGlobalReport("p1");
    expect(writeFileSync.mock.lastCall[1]).toMatchSnapshot();
  });
});
