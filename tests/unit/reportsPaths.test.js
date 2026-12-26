import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
  afterEach,
} from "@jest/globals";
import fs from "fs";
import os from "os";
import path from "path";
import mongoose from "mongoose";

const USER = "64b7f0c2a1b2c3d4e5f60001";
const OTHER = "64b7f0c2a1b2c3d4e5f60002";
const PROJECT = "64b7f0c2a1b2c3d4e5f60003";
const VERSION = "64b7f0c2a1b2c3d4e5f60004";
const HTML_ID = "64b7f0c2a1b2c3d4e5f60005";

const projectFindById = jest.fn();
const reportVersionFindById = jest.fn();
const reportHtmlFindById = jest.fn();

jest.unstable_mockModule("../../models/Project.js", () => ({
  default: { findById: projectFindById },
}));

jest.unstable_mockModule("../../models/reportVersion.model.js", () => ({
  ReportVersion: { findById: reportVersionFindById },
}));

jest.unstable_mockModule("../../models/reportHTML.model.js", () => ({
  ReportHTML: { findById: reportHtmlFindById },
}));

jest.unstable_mockModule("../../utils/report.js", () => ({}));

const { downloadReport, getHTMLReportContent } = await import(
  "../../controllers/reports.controller.js"
);

const oid = (id) => new mongoose.Types.ObjectId(id);

const query = (value) => {
  const q = {
    populate: () => q,
    sort: () => q,
    then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
  };
  return q;
};

const project = {
  _id: oid(PROJECT),
  student: { _id: oid(USER) },
  companySupervisor: { _id: oid(OTHER) },
  universitySupervisor: { _id: oid(OTHER) },
};

const runController = (handler, req) =>
  new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve({ res, next });
      }
    };
    const res = {
      download: jest.fn(finish),
      sendFile: jest.fn(finish),
      status: jest.fn(() => res),
      json: jest.fn(() => res),
    };
    const next = jest.fn(finish);

    handler(req, res, next);
  });

let previousCwd;
let tmpRoot;
let appDir;
let uploadStorageDir;
let htmlStorageDir;

beforeEach(() => {
  jest.resetAllMocks();
  projectFindById.mockReturnValue(query(project));

  previousCwd = process.cwd();
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "reports-paths-"));
  appDir = path.join(tmpRoot, "app");
  uploadStorageDir = path.join(appDir, "storage");
  // utils/report.js ecrit les rapports HTML dans ../storage/reports depuis le repertoire de l'application.
  htmlStorageDir = path.join(tmpRoot, "storage");
  fs.mkdirSync(path.join(uploadStorageDir, "uploads"), { recursive: true });
  fs.mkdirSync(path.join(htmlStorageDir, "reports"), { recursive: true });
  process.chdir(appDir);
  delete process.env.REPORTS_STORAGE_DIR;
  delete process.env.REPORTS_HTML_DIR;
});

afterEach(() => {
  process.chdir(previousCwd);
  delete process.env.REPORTS_STORAGE_DIR;
  delete process.env.REPORTS_HTML_DIR;
  fs.rmSync(tmpRoot, { recursive: true, force: true });
});

describe("downloadReport — chemins enregistrés", () => {
  test("sert un fichier dont fichier vaut storage/uploads/... depuis le repertoire courant", async () => {
    const filePath = path.join(uploadStorageDir, "uploads", "rapport.pdf");
    fs.writeFileSync(filePath, "%PDF-1.4\nrapport");

    reportVersionFindById.mockResolvedValue({
      _id: VERSION,
      project: PROJECT,
      fichier: "storage/uploads/rapport.pdf",
      version: "v1.0",
    });

    const { res, next } = await runController(downloadReport, {
      params: { id: VERSION },
      auth: { userId: USER },
    });

    expect(next).not.toHaveBeenCalled();
    expect(res.download).toHaveBeenCalledWith(
      path.resolve(filePath),
      "rapport_v1.0.pdf"
    );
  });

  test.each([
    "../secret.txt",
    "storage/../secret.txt",
    path.join("..", "secret.txt"),
  ])("refuse un chemin avec '..' : %s", async (fichier) => {
    fs.writeFileSync(path.join(tmpRoot, "secret.txt"), "secret");

    reportVersionFindById.mockResolvedValue({
      _id: VERSION,
      project: PROJECT,
      fichier,
      version: "v1.0",
    });

    const { res, next } = await runController(downloadReport, {
      params: { id: VERSION },
      auth: { userId: USER },
    });

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(res.download).not.toHaveBeenCalled();
  });

  test("refuse un chemin absolu hors de storage", async () => {
    const outside = path.join(tmpRoot, "secret.txt");
    fs.writeFileSync(outside, "secret");

    reportVersionFindById.mockResolvedValue({
      _id: VERSION,
      project: PROJECT,
      fichier: outside,
      version: "v1.0",
    });

    const { res, next } = await runController(downloadReport, {
      params: { id: VERSION },
      auth: { userId: USER },
    });

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(res.download).not.toHaveBeenCalled();
  });
});

describe("getHTMLReportContent — chemins enregistrés", () => {
  test("affiche un rapport HTML dont chemin est le chemin absolu genere sous storage/reports", async () => {
    const htmlPath = path.join(htmlStorageDir, "reports", "global.html");
    fs.writeFileSync(htmlPath, "<html><body>Rapport</body></html>");

    reportHtmlFindById.mockResolvedValue({
      _id: HTML_ID,
      project: PROJECT,
      chemin: htmlPath,
    });

    const { res, next } = await runController(getHTMLReportContent, {
      params: { id: HTML_ID },
      auth: { userId: USER },
    });

    expect(next).not.toHaveBeenCalled();
    expect(res.sendFile).toHaveBeenCalledWith(path.resolve(htmlPath));
  });

  test.each([
    "../secret.html",
    "reports/../../secret.html",
  ])("refuse un chemin avec '..' : %s", async (chemin) => {
    fs.writeFileSync(path.join(tmpRoot, "secret.html"), "<html>secret</html>");

    reportHtmlFindById.mockResolvedValue({
      _id: HTML_ID,
      project: PROJECT,
      chemin,
    });

    const { res, next } = await runController(getHTMLReportContent, {
      params: { id: HTML_ID },
      auth: { userId: USER },
    });

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(res.sendFile).not.toHaveBeenCalled();
  });

  test("refuse un chemin absolu hors de storage", async () => {
    const outside = path.join(tmpRoot, "secret.html");
    fs.writeFileSync(outside, "<html>secret</html>");

    reportHtmlFindById.mockResolvedValue({
      _id: HTML_ID,
      project: PROJECT,
      chemin: outside,
    });

    const { res, next } = await runController(getHTMLReportContent, {
      params: { id: HTML_ID },
      auth: { userId: USER },
    });

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(res.sendFile).not.toHaveBeenCalled();
  });
});
