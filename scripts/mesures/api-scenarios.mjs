// ---------------------------------------------------------------------------
// REL-MAT-01 and REL-TF-01 — Reusable API measure script (V0 / V1).
//
// Usage:
//   node scripts/mesures/api-scenarios.mjs <persistance|erreurs|all>
//
// Environment:
//   APP_DIR       application directory (needed for persistance: server start/stop)
//   OUT_DIR       output directory for raw JSON and Markdown evidence
//   MEASURE_LABEL label used in file names (default: v0)
//   MEASURE_PATCH patch description written in evidence (optional)
//   PORT          backend port when the script manages the server (default 5001)
//   BASE_URL      backend URL (default http://127.0.0.1:<PORT>)
//   DATABASE_URL  required when the script manages the server
//   JWT_SECRET    required when the script manages the server (random if empty)
//
// REL-MAT-01: signup -> signin -> create project -> read -> restart -> read.
// REL-TF-01 : functional errors (invalid body, malformed/absent id, bad JSON).
// JWT errors are excluded from REL-TF-01 (measured by SEC-A1).
// ---------------------------------------------------------------------------
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import path from "node:path";
import { pathToFileURL } from "node:url";

const MODE = (process.argv[2] || "all").toLowerCase();
const APP_DIR = process.env.APP_DIR || "";
const MANAGED = Boolean(APP_DIR);
const PORT = Number(process.env.PORT || 5001);
const BASE_URL = (process.env.BASE_URL || `http://127.0.0.1:${PORT}`).replace(/\/$/, "");
const OUT_DIR = process.env.OUT_DIR || ".";
const LABEL = process.env.MEASURE_LABEL || "v0";
const DATABASE_URL = process.env.DATABASE_URL || "";
const JWT_SECRET =
  process.env.JWT_SECRET || randomBytes(32).toString("hex");
const PATCH = process.env.MEASURE_PATCH || "aucun";

if (!["persistance", "erreurs", "all"].includes(MODE)) {
  console.error("ERREUR : mode attendu : persistance, erreurs ou all.");
  process.exit(2);
}
if (MODE !== "erreurs" && !MANAGED) {
  console.error("ERREUR : APP_DIR est obligatoire pour mesurer la persistance (redemarrage).");
  process.exit(2);
}
if (MANAGED && !DATABASE_URL) {
  console.error("ERREUR : DATABASE_URL est obligatoire quand le script gere le serveur.");
  process.exit(2);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const RUN_ID = `${Date.now()}-${randomBytes(3).toString("hex")}`;
const PASSWORD = `M-${randomBytes(10).toString("hex")}`;

const PROVISION_DIRECT = process.env.MEASURE_PROVISION_SUPERVISORS === "db";
let provisionCtx = null;
let server = null;
let serverLogs = [];

async function ensureProvisioning() {
  if (provisionCtx) return provisionCtx;
  const requireFromApp = createRequire(path.join(APP_DIR, "package.json"));
  const mongoose = requireFromApp("mongoose");
  const bcrypt = requireFromApp("bcrypt");
  const { default: User } = await import(
    pathToFileURL(path.join(APP_DIR, "models", "User.js")).href
  );
  if (mongoose.connection.readyState !== 1) await mongoose.connect(DATABASE_URL);
  provisionCtx = { mongoose, bcrypt, User };
  return provisionCtx;
}

async function provisionSupervisor(accountData) {
  const { bcrypt, User } = await ensureProvisioning();
  const password = await bcrypt.hash(accountData.password, 10);
  return User.create({ email: accountData.email, password, role: accountData.role });
}

async function closeProvisioning() {
  if (!provisionCtx) return;
  await provisionCtx.mongoose.disconnect();
  provisionCtx = null;
}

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
  if (server) return;
  if (await portIsListening()) {
    throw new Error(`Le port ${PORT} est deja utilise. Arretez le serveur existant.`);
  }
  serverLogs = [];
  const child = spawn(process.execPath, ["server.js"], {
    cwd: APP_DIR,
    env: {
      ...process.env,
      PORT: String(PORT),
      DATABASE_URL,
      JWT_SECRET,
      NODE_ENV: "measure",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => serverLogs.push(chunk.toString()));
  child.stderr.on("data", (chunk) => serverLogs.push(chunk.toString()));

  const stopped = () => child.exitCode !== null || child.signalCode !== null;
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (stopped()) {
      throw new Error(
        `Le backend s'est arrete au demarrage (code ${child.exitCode ?? child.signalCode}).\n` +
          serverLogs.join("").slice(-3000)
      );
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
    await sleep(200);
  }
  child.kill("SIGKILL");
  throw new Error(`Le backend n'a pas repondu en 15 s.\n${serverLogs.join("").slice(-3000)}`);
}

async function stopServer() {
  if (!server) return;
  const child = server;
  server = null;
  const stopped = () => child.exitCode !== null || child.signalCode !== null;
  if (stopped()) return;
  child.kill("SIGTERM");
  const deadline = Date.now() + 4000;
  while (!stopped() && Date.now() < deadline) await sleep(50);
  if (!stopped()) {
    child.kill("SIGKILL");
    await sleep(300);
  }
  const freeDeadline = Date.now() + 3000;
  while ((await portIsListening()) && Date.now() < freeDeadline) await sleep(100);
}

async function request(method, route, { token, body, rawBody } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (rawBody !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = rawBody;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const response = await fetch(`${BASE_URL}${route}`, { method, headers, body: payload });
  const text = await response.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  return { status: response.status, body: parsed, text };
}

function redact(text) {
  return String(text ?? "")
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[JETON MASQUE]")
    .replace(/"token"\s*:\s*"[^"]*"/g, '"token":"[JETON MASQUE]"')
    .slice(0, 400);
}

function messageOf(response) {
  if (response && response.body && typeof response.body.message === "string") {
    return redact(response.body.message);
  }
  return redact(response?.text || "");
}

function account(role) {
  return {
    email: `mesure-${LABEL}-${role}-${RUN_ID}-${randomBytes(3).toString("hex")}@example.com`,
    password: PASSWORD,
    role,
  };
}

async function evidenceBase(commande) {
  let commit = process.env.MEASURE_COMMIT || "inconnu";
  if (MANAGED && !process.env.MEASURE_COMMIT) {
    try {
      commit = fs
        .readFileSync(path.join(APP_DIR, ".git"), "utf8")
        .trim();
    } catch {
      // Worktree sans fichier .git lisible directement.
    }
    try {
      const { execFileSync } = await import("node:child_process");
      commit = execFileSync("git", ["-C", APP_DIR, "rev-parse", "HEAD"], {
        encoding: "utf8",
      }).trim();
    } catch {
      // commit inconnu
    }
  }
  return {
    date: new Date().toISOString(),
    commande,
    version: { label: LABEL, commit, patch: PATCH },
    environnement: {
      node: process.version,
      plateforme: `${process.platform} ${process.arch}`,
      systeme: (await import("node:os")).release(),
      port: PORT,
      base_url: BASE_URL,
      serveur_gere_par_script: MANAGED,
    },
  };
}

function writeEvidence(prefix, evidence, markdown) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const jsonPath = path.join(OUT_DIR, `${prefix}-${LABEL}-resultats.json`);
  const mdPath = path.join(OUT_DIR, `${prefix}-${LABEL}-resume.md`);
  fs.writeFileSync(jsonPath, JSON.stringify(evidence, null, 2));
  fs.writeFileSync(mdPath, markdown);
  console.log(`Preuves ecrites : ${jsonPath} ; ${mdPath}`);
}

function escapeCell(value) {
  return String(value ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .slice(0, 400);
}

// ---------------------------------------------------------------------------
// REL-MAT-01 — Create then read, including restart and persistence
// ---------------------------------------------------------------------------
async function runPersistance() {
  await startServer();
  const steps = [];
  let anomaly = false;

  const step = async (name, expected, call) => {
    const startedAt = performance.now();
    let response;
    try {
      response = await call();
    } catch (error) {
      steps.push({
        etape: name,
        attendu: expected,
        http: null,
        statut: "FAIL",
        message: String(error.message).slice(0, 400),
        duree_ms: Math.round(performance.now() - startedAt),
      });
      anomaly = true;
      throw error;
    }
    const ok = response.status === expected;
    steps.push({
      etape: name,
      attendu: expected,
      http: response.status,
      statut: ok ? "PASS" : "FAIL",
      message: messageOf(response),
      duree_ms: Math.round(performance.now() - startedAt),
    });
    if (!ok) anomaly = true;
    return response;
  };

  const check = (name, ok, message) => {
    steps.push({
      etape: name,
      attendu: null,
      http: null,
      statut: ok ? "PASS" : "FAIL",
      message,
      duree_ms: null,
    });
    if (!ok) anomaly = true;
  };

  const university = account("university_supervisor");
  const company = account("company_supervisor");
  const student = account("student");
  const title = `Projet mesure fiabilite ${Date.now()}`;
  let persistenceVerified = false;
  let projectId = null;
  let errorMessage = null;

  try {
    if (PROVISION_DIRECT) {
      for (const [label, item] of [
        ["encadrant universitaire", university],
        ["encadrant entreprise", company],
      ]) {
        await provisionSupervisor(item);
        steps.push({
          etape: `Provisionnement ${label} (base)`,
          attendu: null,
          http: null,
          statut: "PASS",
          message: "Compte cree directement en base (V1, SEC-A2)",
          duree_ms: null,
        });
      }
    } else {
      await step("Inscription encadrant universitaire", 201, () =>
        request("POST", "/api/auth/signup", { body: university })
      );
      await step("Inscription encadrant entreprise", 201, () =>
        request("POST", "/api/auth/signup", { body: company })
      );
    }
    await step("Inscription etudiant", 201, () =>
      request("POST", "/api/auth/signup", { body: student })
    );

    const universitySignin = await step("Connexion encadrant universitaire", 200, () =>
      request("POST", "/api/auth/signin", {
        body: { email: university.email, password: university.password },
      })
    );
    const universityId = universitySignin.body?.userId;
    const companySignin = await step("Connexion encadrant entreprise", 200, () =>
      request("POST", "/api/auth/signin", {
        body: { email: company.email, password: company.password },
      })
    );
    const companyId = companySignin.body?.userId;
    const companyToken = companySignin.body?.token;
    const studentSignin = await step("Connexion etudiant", 200, () =>
      request("POST", "/api/auth/signin", {
        body: { email: student.email, password: student.password },
      })
    );
    const studentToken = studentSignin.body?.token;

    const creation = await step("Creation du projet", 201, () =>
      request("POST", "/api/project", {
        token: studentToken,
        body: {
          title,
          description: "Projet cree par la campagne de mesure REL-MAT-01.",
          startDate: "2026-01-01",
          endDate: "2026-12-31",
          universitySupervisor: universityId,
          companySupervisor: companyId,
        },
      })
    );
    projectId = creation.body?.data?.project?._id;
    check("Identifiant du projet retourne", Boolean(projectId), projectId ? String(projectId) : "absent");

    const before = await step("GET /api/project (avant redemarrage)", 200, () =>
      request("GET", "/api/project", { token: studentToken })
    );
    const beforeProject = (before.body?.data?.project ?? before.body?.data?.projects ?? [])[0] ??
      before.body?.data?.project;

    const restartStarted = performance.now();
    await stopServer();
    await startServer();
    const restartMs = Math.round(performance.now() - restartStarted);
    steps.push({
      etape: "Redemarrage du serveur",
      attendu: null,
      http: null,
      statut: "PASS",
      message: `Serveur arrete puis relance en ${restartMs} ms`,
      duree_ms: restartMs,
    });

    const after = await step("GET /api/project (apres redemarrage)", 200, () =>
      request("GET", "/api/project", { token: studentToken })
    );
    const afterProject = (after.body?.data?.project ?? after.body?.data?.projects ?? [])[0] ??
      after.body?.data?.project;
    const same =
      Boolean(afterProject) &&
      String(afterProject?._id) === String(projectId) &&
      String(afterProject?.title) === String(title);
    persistenceVerified = same;
    check(
      "Verification de la persistance (id + titre)",
      same,
      same
        ? "Projet identique apres redemarrage"
        : `ANOMALIE : projet absent ou different apres redemarrage (${
            beforeProject ? "present avant" : "absent avant"
          })`
    );

    const supervisorRead = await step("GET /api/project/supervisor/all (apres redemarrage)", 200, () =>
      request("GET", "/api/project/supervisor/all", { token: companyToken })
    );
    const projects = supervisorRead.body?.data?.projects || [];
    check(
      "Projet visible par l'encadrant apres redemarrage",
      projects.some((project) => String(project._id) === String(projectId)),
      `${projects.length} projet(s) retourne(s)`
    );
  } catch (error) {
    errorMessage = String(error.message).slice(0, 500);
  }

  const passed = steps.filter((item) => item.statut === "PASS").length;
  const success = passed === steps.length && steps.length > 0 && !anomaly;
  const evidence = await evidenceBase(
    `DATABASE_URL=<base de mesure> JWT_SECRET=<aleatoire> PORT=${PORT} node scripts/mesures/api-scenarios.mjs persistance`
  );
  evidence.rel_mat_01 = {
    scenario: "Inscription -> connexion -> creation projet -> lecture -> redemarrage -> lecture",
    etapes: steps,
    reussis: passed,
    total: steps.length,
    taux: steps.length ? Number(((passed / steps.length) * 100).toFixed(2)) : 0,
    persistance_verifiee: persistenceVerified,
    scenario_reussi: success,
    erreur: errorMessage,
  };

  const rows = steps
    .map(
      (s) =>
        `| ${escapeCell(s.etape)} | ${s.attendu ?? ""} | ${s.http ?? ""} | ${s.statut} | ${escapeCell(s.message)} |`
    )
    .join("\n");
  const markdown = `# REL-MAT-01 — Creer puis relire avec persistance — ${LABEL}

- Date : ${evidence.date}
- Version : ${LABEL} (commit \`${evidence.version.commit}\`)
- Correctif : ${PATCH}
- Systeme : ${evidence.environnement.plateforme}, Node ${evidence.environnement.node}
- Base : dediee aux mesures, port ${PORT}

## Resultat

**${passed}/${steps.length} etapes conformes** — ${success ? "scenario REUSSI" : "scenario ECHOUE"}.
Persistance apres redemarrage : ${persistenceVerified ? "OUI" : "NON"}.

| Etape | Attendu | HTTP | Statut | Message |
|---|---:|---:|---|---|
${rows}

${errorMessage ? `Erreur : ${errorMessage}\n` : ""}
Preuves brutes : \`rel-mat-01-${LABEL}-resultats.json\`.
`;
  writeEvidence("rel-mat-01", evidence, markdown);
  return success;
}

// ---------------------------------------------------------------------------
// REL-TF-01 — Functional errors, server stays operational
// ---------------------------------------------------------------------------
async function runErreurs() {
  if (MANAGED) await startServer();
  const student = account("student");
  const supervisor = account("company_supervisor");

  const studentSignup = await request("POST", "/api/auth/signup", { body: student });
  if (studentSignup.status !== 201) {
    throw new Error(
      `Compte etudiant de mesure non cree : HTTP ${studentSignup.status}.`
    );
  }
  if (PROVISION_DIRECT) {
    await provisionSupervisor(supervisor);
  } else {
    const supervisorSignup = await request("POST", "/api/auth/signup", { body: supervisor });
    if (supervisorSignup.status !== 201) {
      throw new Error(
        `Compte superviseur de mesure non cree : HTTP ${supervisorSignup.status}.`
      );
    }
  }
  const studentSignin = await request("POST", "/api/auth/signin", {
    body: { email: student.email, password: student.password },
  });
  const supervisorSignin = await request("POST", "/api/auth/signin", {
    body: { email: supervisor.email, password: supervisor.password },
  });
  if (studentSignin.status !== 200 || supervisorSignin.status !== 200) {
    throw new Error(
      `Connexion impossible : etudiant HTTP ${studentSignin.status}, superviseur HTTP ${supervisorSignin.status}.`
    );
  }
  const studentToken = studentSignin.body?.token;
  const supervisorToken = supervisorSignin.body?.token;
  const absentId = "64b000000000000000000000";

  const definitions = [
    {
      categorie: "Corps invalide (Zod)",
      route: "POST /api/auth/signup",
      attendu: 400,
      call: () =>
        request("POST", "/api/auth/signup", {
          body: { email: "pas-un-email", password: "123", role: "student" },
        }),
    },
    {
      categorie: "Corps invalide (Zod)",
      route: "POST /api/project",
      attendu: 400,
      call: () =>
        request("POST", "/api/project", {
          token: studentToken,
          body: { title: "ab", description: "court" },
        }),
    },
    {
      categorie: "Corps invalide (Zod — coherence des dates)",
      route: "POST /api/project",
      attendu: 400,
      call: () =>
        request("POST", "/api/project", {
          token: studentToken,
          body: {
            title: "Projet dates incoherentes",
            description: "Description suffisamment longue pour le schema.",
            startDate: "2026-12-31",
            endDate: "2026-01-01",
            universitySupervisor: absentId,
            companySupervisor: absentId,
          },
        }),
    },
    {
      categorie: "Identifiant inexistant",
      route: `GET /api/project/${absentId}`,
      attendu: 404,
      call: () => request("GET", `/api/project/${absentId}`, { token: supervisorToken }),
    },
    {
      categorie: "Identifiant mal forme",
      route: "GET /api/project/pas-un-id",
      attendu: 400,
      call: () => request("GET", "/api/project/pas-un-id", { token: supervisorToken }),
    },
    {
      categorie: "JSON incorrect",
      route: "POST /api/auth/signin",
      attendu: 400,
      call: () => request("POST", "/api/auth/signin", { rawBody: '{"email":' }),
    },
    {
      categorie: "Identifiant mal forme",
      route: "GET /tasks/pas-un-id",
      attendu: 400,
      call: () => request("GET", "/tasks/pas-un-id", { token: studentToken }),
    },
    {
      categorie: "Identifiant inexistant",
      route: `GET /tasks/${absentId}`,
      attendu: 404,
      call: () => request("GET", `/tasks/${absentId}`, { token: studentToken }),
    },
    {
      categorie: "Corps invalide (Zod — statut)",
      route: `PATCH /tasks/${absentId}/status`,
      attendu: 400,
      call: () =>
        request("PATCH", `/tasks/${absentId}/status`, {
          token: studentToken,
          body: { status: "Archive" },
        }),
    },
    {
      categorie: "Corps invalide (Mongoose, route sans Zod)",
      route: "POST /meetings",
      attendu: 400,
      call: () => request("POST", "/meetings", { token: studentToken, body: {} }),
    },
  ];

  const cases = [];
  for (const definition of definitions) {
    const startedAt = performance.now();
    let response = null;
    let errorMessage = null;
    try {
      response = await definition.call();
    } catch (error) {
      errorMessage = String(error.message).slice(0, 400);
    }
    let health = { status: null };
    try {
      health = await request("GET", "/");
    } catch {
      health = { status: null };
    }
    const entry = {
      categorie: definition.categorie,
      route: definition.route,
      attendu: definition.attendu,
      http: response ? response.status : null,
      message: response ? messageOf(response) : errorMessage,
      conforme: Boolean(response) && response.status === definition.attendu,
      anomalie_500: Boolean(response) && response.status >= 500,
      serveur_operationnel: health.status === 200,
      duree_ms: Math.round(performance.now() - startedAt),
    };
    cases.push(entry);
  }

  const conformes = cases.filter((item) => item.conforme).length;
  const avoidable500 = cases.filter((item) => item.anomalie_500).length;
  const allOperational = cases.every((item) => item.serveur_operationnel);
  const success = conformes === cases.length && avoidable500 === 0 && allOperational;

  const evidence = await evidenceBase(
    `DATABASE_URL=<base de mesure> JWT_SECRET=<aleatoire> PORT=${PORT} node scripts/mesures/api-scenarios.mjs erreurs`
  );
  evidence.rel_tf_01 = {
    total_cas: cases.length,
    cas_conformes: conformes,
    taux: Number(((conformes / cases.length) * 100).toFixed(2)),
    reponses_500_evitables: avoidable500,
    serveur_operationnel_apres_chaque_cas: allOperational,
    cas: cases,
    resultat: success ? "REUSSI" : "ECHOUE",
  };

  const rows = cases
    .map(
      (c) =>
        `| ${escapeCell(c.categorie)} | \`${c.route}\` | ${c.attendu} | ${c.http ?? ""} | ${
          c.conforme ? "PASS" : "ECHEC"
        } | ${c.serveur_operationnel ? "oui" : "non"} | ${escapeCell(c.message)} |`
    )
    .join("\n");
  const markdown = `# REL-TF-01 — Erreurs fonctionnelles — ${LABEL}

- Date : ${evidence.date}
- Version : ${LABEL} (commit \`${evidence.version.commit}\`)
- Correctif : ${PATCH}
- Systeme : ${evidence.environnement.plateforme}, Node ${evidence.environnement.node}
- Base : dediee aux mesures, port ${PORT}

## Resultat

**${conformes}/${cases.length} cas conformes** — ${success ? "REUSSI" : "ECHOUE"}.
Reponses HTTP 500 evitables : **${avoidable500}**.
Serveur operationnel (GET / = 200) apres chaque cas : ${allOperational ? "oui" : "non"}.

| Categorie | Route | Attendu | HTTP | Statut | Serveur OK apres | Message |
|---|---|---:|---:|---|---|---|
${rows}

Les erreurs JWT sont exclues de REL-TF-01 (mesurees par SEC-A1).
Preuves brutes : \`rel-tf-01-${LABEL}-resultats.json\`.
`;
  writeEvidence("rel-tf-01", evidence, markdown);
  return success;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
let ok = true;
try {
  if (MODE === "persistance" || MODE === "all") {
    const result = await runPersistance();
    console.log(`REL-MAT-01 : ${result ? "REUSSI" : "ECHOUE"}`);
    ok = ok && result;
  }
  if (MODE === "erreurs" || MODE === "all") {
    const result = await runErreurs();
    console.log(`REL-TF-01 : ${result ? "REUSSI" : "ECHOUE"}`);
    ok = ok && result;
  }
} catch (error) {
  console.error(`ERREUR : ${error.message}`);
  ok = false;
} finally {
  await closeProvisioning();
  await stopServer();
}
process.exit(ok ? 0 : 1);
