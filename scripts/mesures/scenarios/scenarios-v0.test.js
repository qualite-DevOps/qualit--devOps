// ---------------------------------------------------------------------------
// Scenarios fonctionnels SC-01 a SC-07 sur le backend V0
// (tag v0-baseline + correctif d'import models/Sprint.js).
//
// Chaque scenario utilise des comptes temporaires et des donnees fictives.
// Les routes sont celles du code V0 : aucune route inventee. Chaque creation
// est suivie d'une relecture. Un comportement defectueux est marque ANOMALIE ;
// il n'est jamais compte comme un succes.
//
// Execution (depuis une copie Linux du depot, npm ci effectue) :
//   DATABASE_URL=... JWT_SECRET=... PORT=5001 \
//     node --test tests/mesure-v0/scenarios-v0.test.js
// ---------------------------------------------------------------------------
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  account,
  api,
  APP_DIR,
  closeProvisioning,
  COMMIT,
  LABEL,
  messageOf,
  OUT_DIR,
  provisionUser,
  restartServer,
  startServer,
  stopServer,
  TAG,
} from "./helpers/measure.js";

const RESTART_ENABLED = process.env.MEASURE_RESTART === "1";
const PROVISION_DIRECT = process.env.MEASURE_PROVISION_SUPERVISORS === "db";
const PATCH_APPLIED = process.env.MEASURE_PATCH_APPLIQUE !== "non";
const BACKEND_NOTE =
  process.env.MEASURE_BACKEND_NOTE ||
  "code V0 avec correctif d'import (`utils/report.js` : `models/Sprint.js`)";
const BASE_NAME = process.env.MEASURE_BASE_NAME || "pfe_tracker_v0_measure";

const evidence = {
  mesure: RESTART_ENABLED
    ? ["SC-01", "SC-02", "SC-03", "SC-04", "SC-05", "SC-06", "SC-07", "SC-RELANCE"]
    : ["SC-01", "SC-02", "SC-03", "SC-04", "SC-05", "SC-06", "SC-07"],
  indicateurs: ["REL-MAT-01", "UTI-1", "UTI-2", "UTI-4"],
  date: new Date().toISOString(),
  commande:
    `DATABASE_URL=mongodb://<hote>:27018/${BASE_NAME} JWT_SECRET=<aleatoire> PORT=5001 node --test scenarios.test.js`,
  version: {
    tag: TAG,
    commit: COMMIT,
    correctif: PATCH_APPLIED
      ? "docs/mesures/v0/patch-demarrage-casse-sprint.patch"
      : "aucun (V1 sans patch)",
  },
  environnement: {
    node: process.version,
    plateforme: `${process.platform} ${process.arch}`,
    port: Number(process.env.PORT || 5001),
    base: BASE_NAME,
    patch_applique: PATCH_APPLIED,
    correctif: PATCH_APPLIED
      ? "utils/report.js : ../models/sprint.js -> ../models/Sprint.js"
      : "aucun",
    redemarrage_active: RESTART_ENABLED,
    application: APP_DIR,
  },
  scenarios: [],
  non_mesurables: [
    {
      indicateur: "UTI-3 (SUS)",
      raison:
        "Aucun staging et aucun participant dans cette campagne : le questionnaire SUS n'a pas ete administre.",
    },
    {
      indicateur: "UTI-5 (>= 5 participants)",
      raison:
        "Aucun participant recrute dans cette campagne ; la mesure exige un environnement de staging et des utilisateurs reels.",
    },
  ],
  limites: [
    "Mesure locale, base MongoDB dediee, un seul serveur, aucun trafic concurrent.",
    "Donnees fictives et comptes temporaires propres a cette execution.",
    RESTART_ENABLED
      ? "Les scenarios SC-01 a SC-07 ne redemarrent pas le serveur ; le scenario SC-RELANCE teste le redemarrage et la relecture des donnees."
      : "Les scenarios ne redemarrent pas le serveur : la persistance apres redemarrage reste mesuree par REL-MAT-01.",
    "Les codes 5xx et les acces non autorises sont des constats, sans seuil ; SEC-C1 reste mesure par Emna.",
    "Un scenario dont un test constate un defaut est marque ANOMALIE et ne compte pas comme succes.",
    "Une seule execution : la variance des durees n'est pas mesuree.",
  ],
};

before(async () => {
  try {
    await startServer();
  } catch (error) {
    evidence.erreur_demarrage = String(error.message).slice(0, 1000);
    throw error;
  }
});

after(async () => {
  await closeProvisioning();
  await stopServer();
  const paths = writeEvidence();
  console.log(`Preuves ecrites : ${paths.jsonPath} ; ${paths.mdPath}`);
});

function escapeCell(value) {
  return String(value ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .slice(0, 400);
}

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

function sameFields(reference, actual, fields) {
  return fields.filter(
    (field) => String(reference?.[field] ?? "") !== String(actual?.[field] ?? "")
  );
}

async function runScenario(definition, body) {
  const scenario = {
    id: definition.id,
    titre: definition.titre,
    exigences: definition.exigences,
    statut: "EN_COURS",
    statut_fonctionnel: "EN_COURS",
    duree_ms: 0,
    requetes: 0,
    etapes: [],
    incidents: [],
    pertes_donnees: [],
    acces_non_autorises: [],
  };

  let failed = false;
  let anomaly = false;
  let functionalAnomaly = false;
  const scenarioStartedAt = performance.now();

  const addStep = (entry) => scenario.etapes.push(entry);

  const ctx = {
    scenario,
    async step(nom, attendu, call) {
      scenario.requetes += 1;
      const startedAt = performance.now();
      let response;
      try {
        response = await call();
      } catch (error) {
        const entry = {
          nom,
          attendu,
          http: null,
          statut: "ECHEC",
          message: String(error.message).slice(0, 400),
          duree_ms: Math.round(performance.now() - startedAt),
        };
        addStep(entry);
        failed = true;
        scenario.incidents.push(`${nom} : ${entry.message}`);
        throw error;
      }

      const entry = {
        nom,
        attendu,
        http: response.status,
        statut: response.status === attendu ? "PASS" : "ECHEC",
        message: messageOf(response),
        duree_ms: Math.round(performance.now() - startedAt),
      };
      addStep(entry);

      if (response.status !== attendu) {
        failed = true;
        scenario.incidents.push(
          `${nom} : HTTP ${response.status} (attendu ${attendu}) — ${entry.message}`
        );
        throw new Error(
          `${nom} : HTTP ${response.status} (attendu ${attendu}) — ${entry.message}`
        );
      }
      return response;
    },
    check(nom, ok, message) {
      addStep({
        nom,
        attendu: null,
        http: null,
        statut: ok ? "PASS" : "ANOMALIE",
        message,
        duree_ms: 0,
      });
      if (!ok) {
        anomaly = true;
        functionalAnomaly = true;
        scenario.incidents.push(`${nom} : ${message}`);
      }
    },
    async probe(nom, attendu, call, options = {}) {
      scenario.requetes += 1;
      const startedAt = performance.now();
      let response;
      try {
        response = await call();
      } catch (error) {
        addStep({
          nom,
          attendu,
          http: null,
          statut: "ANOMALIE",
          message: String(error.message).slice(0, 400),
          duree_ms: Math.round(performance.now() - startedAt),
        });
        anomaly = true;
        scenario.incidents.push(`${nom} : sonde impossible — ${String(error.message).slice(0, 300)}`);
        return null;
      }

      const ok = response.status === attendu;
      const entry = {
        nom,
        attendu,
        http: response.status,
        statut: ok ? "PASS" : "ANOMALIE",
        message: messageOf(response),
        duree_ms: Math.round(performance.now() - startedAt),
      };
      addStep(entry);

      if (!ok) {
        anomaly = true;
        scenario.incidents.push(
          `${nom} : HTTP ${response.status} (attendu ${attendu}) — ${entry.message}`
        );
        const acces = options.accesNonAutorise === true &&
          (attendu === 401 || attendu === 403) &&
          response.status >= 200 &&
          response.status < 300;
        if (acces) {
          scenario.acces_non_autorises.push({
            scenario: definition.id,
            sonde: nom,
            attendu,
            http: response.status,
            message: entry.message,
            anomalie: true,
          });
        }
      }
      return response;
    },
  };

  try {
    await body(ctx);
  } catch (error) {
    failed = true;
    scenario.erreur = String(error.message).slice(0, 500);
    if (!scenario.incidents.some((item) => item.includes(scenario.erreur))) {
      scenario.incidents.push(`Scenario interrompu : ${scenario.erreur}`);
    }
  }

  // Duree de bout en bout du scenario (creation des comptes incluse).
  scenario.duree_ms = Math.round(performance.now() - scenarioStartedAt);
  scenario.statut_fonctionnel = failed
    ? "ECHOUE"
    : functionalAnomaly
      ? "ANOMALIE"
      : "REUSSI";
  scenario.statut = failed ? "ECHOUE" : anomaly ? "ANOMALIE" : "REUSSI";
  evidence.scenarios.push(scenario);
  return scenario;
}

// ---------------------------------------------------------------------------
// Fabriques de donnees : chaque scenario cree ses propres comptes et donnees.
// ---------------------------------------------------------------------------
async function createActors(ctx) {
  const actors = {};
  for (const role of ["student", "company_supervisor", "university_supervisor"]) {
    const credentials = account(role);
    if (role !== "student" && PROVISION_DIRECT) {
      await provisionUser(credentials);
      ctx.check(
        `Provisionnement ${role} en base (V1, SEC-A2)`,
        true,
        "Compte encadrant cree directement en base."
      );
    } else {
      await ctx.step(`Inscription ${role}`, 201, () =>
        api().post("/api/auth/signup").send(credentials)
      );
    }
    const signin = await ctx.step(`Connexion ${role}`, 200, () =>
      api()
        .post("/api/auth/signin")
        .send({ email: credentials.email, password: credentials.password })
    );
    actors[role] = {
      ...credentials,
      id: signin.body?.userId,
      token: signin.body?.token,
    };
    assert.ok(actors[role].id && actors[role].token, `Compte ${role} sans identifiant ou jeton.`);
  }
  return actors;
}

async function createProject(ctx, actors, label) {
  const title = `Projet ${label} ${Date.now()}`;
  const response = await ctx.step("Creation du projet", 201, () =>
    api()
      .post("/api/project")
      .set(auth(actors.student.token))
      .send({
        title,
        description: `Projet fictif du scenario ${label}.`,
        startDate: "2026-02-01",
        endDate: "2026-12-31",
        universitySupervisor: actors.university_supervisor.id,
        companySupervisor: actors.company_supervisor.id,
      })
  );
  const project = response.body?.data?.project;
  assert.ok(project?._id, "Projet cree sans identifiant.");
  return project;
}

async function createSprint(ctx, actors, project, label) {
  const response = await ctx.step("Creation du sprint", 201, () =>
    api()
      .post(`/api/project/${project._id}/sprint`)
      .set(auth(actors.student.token))
      .send({
        title: `Sprint ${label}`,
        description: `Sprint fictif du scenario ${label}.`,
        startDate: "2026-02-01",
        endDate: "2026-02-15",
      })
  );
  const sprint = response.body?.sprint;
  assert.ok(sprint?._id, "Sprint cree sans identifiant.");
  return sprint;
}

async function createUserStory(ctx, actors, sprint, label) {
  const nom = `US ${label} ${Date.now()}`;
  const response = await ctx.step("Creation de la user story", 201, () =>
    api()
      .post(`/api/project/sprint/${sprint._id}/userstory`)
      .set(auth(actors.student.token))
      .send({
        nom,
        description: `User story fictive du scenario ${label}.`,
        priorite: 2,
      })
  );
  const story = response.body?.data?.userStory;
  assert.ok(story?._id, "User story creee sans identifiant.");
  return story;
}

async function createTask(ctx, actors, story, label) {
  const title = `Tache ${label} ${Date.now()}`;
  const response = await ctx.step("Creation de la tache", 201, () =>
    api()
      .post(`/tasks/userstory/${story._id}`)
      .set(auth(actors.student.token))
      .send({
        title,
        description: `Tache fictive du scenario ${label}.`,
        estimatedHours: 4,
      })
  );
  const task = response.body?.data?.task;
  assert.ok(task?._id, "Tache creee sans identifiant.");
  return task;
}

async function markTaskDone(ctx, actors, task) {
  const response = await ctx.step("Passage de la tache a Done", 200, () =>
    api()
      .patch(`/tasks/${task._id}/status`)
      .set(auth(actors.student.token))
      .send({ status: "Done", comment: "Scenario de mesure" })
  );
  return response.body?.data?.task;
}

function checkNoDataLoss(ctx, label, reference, actual, fields) {
  const differences = sameFields(reference, actual, fields);
  const ok = differences.length === 0;
  ctx.check(
    label,
    ok,
    ok
      ? "Donnee identique apres relecture."
      : `ANOMALIE : champs differents apres relecture (${differences.join(", ")}).`
  );
  if (!ok) {
    ctx.scenario.pertes_donnees.push({
      scenario: ctx.scenario.id,
      relecture: label,
      champs: differences,
      reference: Object.fromEntries(fields.map((field) => [field, reference?.[field]])),
      relu: Object.fromEntries(fields.map((field) => [field, actual?.[field]])),
    });
  }
}

// ---------------------------------------------------------------------------
// SC-01 — connexion et projet
// ---------------------------------------------------------------------------
test("SC-01 — connexion et projet", async () => {
  const scenario = await runScenario(
    {
      id: "SC-01",
      titre: "Connexion et projet",
      exigences: ["REL-MAT-01", "UTI-1", "UTI-2"],
    },
    async (ctx) => {
      const actors = await createActors(ctx);
      const project = await createProject(ctx, actors, "SC-01");

      const read = await ctx.step("GET /api/project (relire le projet cree)", 200, () =>
        api().get("/api/project").set(auth(actors.student.token))
      );
      const reread = read.body?.data?.project;
      assert.ok(reread?._id, "Le projet relu est absent.");
      checkNoDataLoss(ctx, "Projet cree puis relu (id + titre)", project, reread, [
        "_id",
        "title",
      ]);

      await ctx.probe(
        "POST /api/project par un encadrant (doit etre refuse)",
        403,
        () =>
          api()
            .post("/api/project")
            .set(auth(actors.company_supervisor.token))
            .send({
              title: "Projet refuse",
              description: "Un encadrant ne doit pas creer de projet.",
              startDate: "2026-02-01",
              endDate: "2026-12-31",
              universitySupervisor: actors.university_supervisor.id,
              companySupervisor: actors.company_supervisor.id,
            }),
        { accesNonAutorise: true }
      );

      await ctx.probe(
        "GET /api/project sans jeton (doit etre refuse)",
        401,
        () => api().get("/api/project"),
        { accesNonAutorise: true }
      );
    }
  );

  assert.equal(
    scenario.statut,
    "REUSSI",
    `${scenario.id} : ${scenario.statut} — ${scenario.incidents.join(" | ")}`
  );
});

// ---------------------------------------------------------------------------
// SC-02 — sprints et user stories
// ---------------------------------------------------------------------------
test("SC-02 — sprints et user stories", async () => {
  const scenario = await runScenario(
    {
      id: "SC-02",
      titre: "Sprints et user stories",
      exigences: ["REL-MAT-01", "UTI-1", "UTI-2", "UTI-4"],
    },
    async (ctx) => {
      const actors = await createActors(ctx);
      const project = await createProject(ctx, actors, "SC-02");
      const sprint = await createSprint(ctx, actors, project, "SC-02");

      const readSprint = await ctx.step("GET sprint par identifiant", 200, () =>
        api()
          .get(`/api/project/${project._id}/sprint/${sprint._id}`)
          .set(auth(actors.student.token))
      );
      const sprintReread = readSprint.body?.sprint;
      assert.ok(sprintReread?._id, "Le sprint relu est absent.");
      checkNoDataLoss(ctx, "Sprint cree puis relu (id + titre)", sprint, sprintReread, [
        "_id",
        "title",
      ]);

      const listSprints = await ctx.step("GET liste des sprints du projet", 200, () =>
        api()
          .get(`/api/project/${project._id}/sprint`)
          .set(auth(actors.student.token))
      );
      const sprints = listSprints.body?.sprints || [];
      const sprintInList = sprints.some(
        (item) => String(item._id) === String(sprint._id)
      );
      ctx.check(
        "Le sprint cree apparait dans la liste du projet",
        sprintInList,
        sprintInList
          ? "Sprint present dans la liste."
          : "ANOMALIE : sprint absent de la liste du projet."
      );

      const story = await createUserStory(ctx, actors, sprint, "SC-02");
      const readStory = await ctx.step("GET user story par identifiant", 200, () =>
        api()
          .get(`/api/project/sprint/${sprint._id}/userstory/${story._id}`)
          .set(auth(actors.student.token))
      );
      const storyReread = readStory.body?.model;
      assert.ok(storyReread?._id, "La user story relue est absente.");
      checkNoDataLoss(ctx, "User story creee puis relue (id + nom)", story, storyReread, [
        "_id",
        "nom",
      ]);

      const listStories = await ctx.step("GET liste des user stories du sprint", 200, () =>
        api()
          .get(`/api/project/sprint/${sprint._id}/userstory`)
          .set(auth(actors.student.token))
      );
      const stories = listStories.body?.model || [];
      const storyInList = stories.some(
        (item) => String(item._id) === String(story._id)
      );
      ctx.check(
        "La user story creee apparait dans la liste du sprint",
        storyInList,
        storyInList
          ? "User story presente dans la liste."
          : "ANOMALIE : user story absente de la liste du sprint."
      );

      await ctx.probe(
        "POST sprint par un encadrant (doit etre refuse)",
        403,
        () =>
          api()
            .post(`/api/project/${project._id}/sprint`)
            .set(auth(actors.company_supervisor.token))
            .send({
              title: "Sprint refuse",
              startDate: "2026-03-01",
              endDate: "2026-03-15",
            }),
        { accesNonAutorise: true }
      );

      // Constat : les routes userStory ne montent pas loggedMiddleware.
      await ctx.probe(
        "GET user stories du sprint sans jeton (doit etre refuse)",
        401,
        () => api().get(`/api/project/sprint/${sprint._id}/userstory`),
        { accesNonAutorise: true }
      );
    }
  );

  assert.equal(
    scenario.statut,
    "REUSSI",
    `${scenario.id} : ${scenario.statut} — ${scenario.incidents.join(" | ")}`
  );
});

// ---------------------------------------------------------------------------
// SC-03 — taches et historique
// ---------------------------------------------------------------------------
test("SC-03 — taches et historique", async () => {
  const scenario = await runScenario(
    {
      id: "SC-03",
      titre: "Taches et historique",
      exigences: ["REL-MAT-01", "UTI-1", "UTI-2", "UTI-4"],
    },
    async (ctx) => {
      const actors = await createActors(ctx);
      const project = await createProject(ctx, actors, "SC-03");
      const sprint = await createSprint(ctx, actors, project, "SC-03");
      const story = await createUserStory(ctx, actors, sprint, "SC-03");
      const task = await createTask(ctx, actors, story, "SC-03");

      const readTask = await ctx.step("GET tache par identifiant", 200, () =>
        api().get(`/tasks/${task._id}`).set(auth(actors.student.token))
      );
      const taskReread = readTask.body?.data?.task;
      assert.ok(taskReread?._id, "La tache relue est absente.");
      checkNoDataLoss(ctx, "Tache creee puis relue (id + titre)", task, taskReread, [
        "_id",
        "title",
      ]);

      const history1 = await ctx.step("GET historique initial de la tache", 200, () =>
        api().get(`/tasks/${task._id}/history`).set(auth(actors.student.token))
      );
      const initialHistory = history1.body?.data?.history || [];
      ctx.check(
        "Historique initial a une entree",
        initialHistory.length === 1,
        `Historique initial : ${initialHistory.length} entree(s).`
      );

      const updatedTask = await ctx.step("PATCH statut de la tache", 200, () =>
        api()
          .patch(`/tasks/${task._id}/status`)
          .set(auth(actors.student.token))
          .send({ status: "InProgress", comment: "Passage en cours" })
      );
      ctx.check(
        "La reponse du changement de statut renvoie InProgress",
        updatedTask.body?.data?.task?.status === "InProgress",
        `Statut renvoye : ${updatedTask.body?.data?.task?.status}.`
      );

      const readUpdated = await ctx.step("GET tache apres changement de statut", 200, () =>
        api().get(`/tasks/${task._id}`).set(auth(actors.student.token))
      );
      const updatedReread = readUpdated.body?.data?.task;
      ctx.check(
        "Le statut relu est InProgress",
        updatedReread?.status === "InProgress",
        `Statut relu : ${updatedReread?.status}.`
      );

      const history2 = await ctx.step("GET historique apres changement de statut", 200, () =>
        api().get(`/tasks/${task._id}/history`).set(auth(actors.student.token))
      );
      const historyAfter = history2.body?.data?.history || [];
      ctx.check(
        "Historique apres changement : deux entrees",
        historyAfter.length === 2,
        `Historique apres changement : ${historyAfter.length} entree(s).`
      );
      ctx.check(
        "La derniere entree d'historique porte le statut InProgress",
        historyAfter[historyAfter.length - 1]?.status === "InProgress",
        `Dernier statut d'historique : ${historyAfter[historyAfter.length - 1]?.status}.`
      );

      const listTasks = await ctx.step("GET taches filtrees par user story", 200, () =>
        api()
          .get(`/tasks?userStory=${story._id}`)
          .set(auth(actors.student.token))
      );
      const tasks = listTasks.body?.data?.tasks || [];
      ctx.check(
        "La tache creee apparait dans la liste filtree",
        tasks.some((item) => String(item._id) === String(task._id)),
        "Tache presente dans la liste."
      );

      await ctx.probe(
        "PATCH statut par un encadrant (doit etre refuse)",
        403,
        () =>
          api()
            .patch(`/tasks/${task._id}/status`)
            .set(auth(actors.company_supervisor.token))
            .send({ status: "Done" }),
        { accesNonAutorise: true }
      );

      await ctx.probe(
        "GET tache sans jeton (doit etre refuse)",
        401,
        () => api().get(`/tasks/${task._id}`),
        { accesNonAutorise: true }
      );
    }
  );

  assert.equal(
    scenario.statut,
    "REUSSI",
    `${scenario.id} : ${scenario.statut} — ${scenario.incidents.join(" | ")}`
  );
});

// ---------------------------------------------------------------------------
// SC-04 — tableau de bord
// ---------------------------------------------------------------------------
test("SC-04 — tableau de bord", async () => {
  const scenario = await runScenario(
    {
      id: "SC-04",
      titre: "Tableau de bord",
      exigences: ["UTI-1", "UTI-2", "UTI-4"],
    },
    async (ctx) => {
      const actors = await createActors(ctx);
      const project = await createProject(ctx, actors, "SC-04");
      const sprint = await createSprint(ctx, actors, project, "SC-04");
      const story = await createUserStory(ctx, actors, sprint, "SC-04");
      const task = await createTask(ctx, actors, story, "SC-04");
      await markTaskDone(ctx, actors, task);

      const doneRead = await ctx.step("GET tache Done avant tableau de bord", 200, () =>
        api().get(`/tasks/${task._id}`).set(auth(actors.student.token))
      );
      ctx.check(
        "La tache relue est Done",
        doneRead.body?.data?.task?.status === "Done",
        `Statut relu : ${doneRead.body?.data?.task?.status}.`
      );

      const dashboardStudent = await ctx.step("GET /api/dashboard (etudiant)", 200, () =>
        api().get("/api/dashboard").set(auth(actors.student.token))
      );
      const studentBody = dashboardStudent.body;
      ctx.check(
        "Tableau de bord etudiant : role student",
        studentBody?.role === "student",
        `Role renvoye : ${studentBody?.role}.`
      );
      const dashboardProjectMatches =
        String(studentBody?.data?.project?._id) === String(project._id);
      ctx.check(
        "Tableau de bord etudiant : projet cree present",
        dashboardProjectMatches,
        dashboardProjectMatches
          ? "Le projet du tableau de bord correspond au projet cree."
          : "ANOMALIE : le projet du tableau de bord ne correspond pas au projet cree."
      );
      ctx.check(
        "Tableau de bord etudiant : la tache creee est comptee",
        Number(studentBody?.data?.stats?.totalTasks) >= 1,
        `totalTasks = ${studentBody?.data?.stats?.totalTasks} alors qu'une tache Done a ete creee.`
      );

      const dashboardSupervisor = await ctx.step(
        "GET /api/dashboard (encadrant entreprise)",
        200,
        () => api().get("/api/dashboard").set(auth(actors.company_supervisor.token))
      );
      ctx.check(
        "Tableau de bord encadrant : role supervisor",
        dashboardSupervisor.body?.role === "supervisor",
        `Role renvoye : ${dashboardSupervisor.body?.role}.`
      );
      ctx.check(
        "Tableau de bord encadrant : le projet est compte",
        Number(dashboardSupervisor.body?.data?.projectsCount) >= 1,
        `projectsCount = ${dashboardSupervisor.body?.data?.projectsCount}.`
      );

      await ctx.probe(
        "GET /api/dashboard sans jeton (doit etre refuse)",
        401,
        () => api().get("/api/dashboard"),
        { accesNonAutorise: true }
      );
    }
  );

  assert.equal(
    scenario.statut,
    "REUSSI",
    `${scenario.id} : ${scenario.statut} — ${scenario.incidents.join(" | ")}`
  );
});

// ---------------------------------------------------------------------------
// SC-05 — projets de l'encadrant
// ---------------------------------------------------------------------------
test("SC-05 — projets de l'encadrant", async () => {
  const scenario = await runScenario(
    {
      id: "SC-05",
      titre: "Projets de l'encadrant",
      exigences: ["REL-MAT-01", "UTI-1", "UTI-2", "UTI-4"],
    },
    async (ctx) => {
      const actors = await createActors(ctx);
      const project = await createProject(ctx, actors, "SC-05");

      const list = await ctx.step(
        "GET projets de l'encadrant entreprise",
        200,
        () => api().get("/api/project/supervisor/all").set(auth(actors.company_supervisor.token))
      );
      const projects = list.body?.data?.projects || [];
      ctx.check(
        "Le projet cree apparait dans la liste de l'encadrant",
        projects.some((item) => String(item._id) === String(project._id)),
        "Projet present dans la liste."
      );

      const readCompany = await ctx.step(
        "GET projet par identifiant (encadrant entreprise)",
        200,
        () => api().get(`/api/project/${project._id}`).set(auth(actors.company_supervisor.token))
      );
      checkNoDataLoss(
        ctx,
        "Projet relu par l'encadrant entreprise (id + titre)",
        project,
        readCompany.body?.data?.project,
        ["_id", "title"]
      );

      const readUniversity = await ctx.step(
        "GET projet par identifiant (encadrant universitaire)",
        200,
        () => api().get(`/api/project/${project._id}`).set(auth(actors.university_supervisor.token))
      );
      checkNoDataLoss(
        ctx,
        "Projet relu par l'encadrant universitaire (id + titre)",
        project,
        readUniversity.body?.data?.project,
        ["_id", "title"]
      );

      // Encadrant non associe au projet.
      const outsiderCredentials = account("company_supervisor");
      if (PROVISION_DIRECT) {
        await provisionUser(outsiderCredentials);
        ctx.check(
          "Provisionnement encadrant non associe en base (V1, SEC-A2)",
          true,
          "Compte encadrant cree directement en base."
        );
      } else {
        await ctx.step("Inscription encadrant non associe", 201, () =>
          api().post("/api/auth/signup").send(outsiderCredentials)
        );
      }
      const outsiderSignin = await ctx.step("Connexion encadrant non associe", 200, () =>
        api()
          .post("/api/auth/signin")
          .send({ email: outsiderCredentials.email, password: outsiderCredentials.password })
      );
      const outsiderToken = outsiderSignin.body?.token;
      assert.ok(outsiderToken, "Jeton de l'encadrant non associe absent.");

      await ctx.probe(
        "GET projet par un encadrant non associe (doit etre refuse)",
        403,
        () => api().get(`/api/project/${project._id}`).set(auth(outsiderToken)),
        { accesNonAutorise: true }
      );

      await ctx.probe(
        "GET projets encadrant par un etudiant (doit etre refuse)",
        403,
        () =>
          api().get("/api/project/supervisor/all").set(auth(actors.student.token)),
        { accesNonAutorise: true }
      );
    }
  );

  assert.equal(
    scenario.statut,
    "REUSSI",
    `${scenario.id} : ${scenario.statut} — ${scenario.incidents.join(" | ")}`
  );
});

// ---------------------------------------------------------------------------
// SC-06 — rapports
// ---------------------------------------------------------------------------
test("SC-06 — rapports", async () => {
  const scenario = await runScenario(
    {
      id: "SC-06",
      titre: "Rapports",
      exigences: ["REL-MAT-01", "UTI-1", "UTI-2", "UTI-4"],
    },
    async (ctx) => {
      const actors = await createActors(ctx);
      const project = await createProject(ctx, actors, "SC-06");

      // Multer ecrit dans storage/uploads relativement au repertoire courant.
      fs.mkdirSync(path.join(APP_DIR, "storage", "uploads"), { recursive: true });

      const upload = await ctx.step("POST /reports/upload (PDF fictif)", 201, () =>
        api()
          .post("/reports/upload")
          .set(auth(actors.student.token))
          .field("projectId", String(project._id))
          .field("version", "v1.0")
          .field("notes", "Rapport fictif du scenario SC-06.")
          .attach("file", Buffer.from("%PDF-1.4\n% rapport de mesure\n"), {
            filename: "rapport-sc06.pdf",
            contentType: "application/pdf",
          })
      );
      const report = upload.body?.data;
      assert.ok(report?._id, "Rapport uploadé sans identifiant.");

      const versions = await ctx.step(
        "GET /reports/versions/:projectId (encadrant)",
        200,
        () =>
          api()
            .get(`/reports/versions/${project._id}`)
            .set(auth(actors.company_supervisor.token))
      );
      const versionList = versions.body?.data || [];
      ctx.check(
        "Le rapport uploade apparait dans les versions du projet",
        versionList.some((item) => String(item._id) === String(report._id)),
        `Versions retournees : ${versionList.length}.`
      );

      const metadata = await ctx.step(
        "GET /reports/version/:id (etudiant)",
        200,
        () => api().get(`/reports/version/${report._id}`).set(auth(actors.student.token))
      );
      checkNoDataLoss(
        ctx,
        "Rapport uploade puis relu (id + version)",
        report,
        metadata.body?.data,
        ["_id", "version"]
      );

      const download = await ctx.step(
        "GET /reports/download/:id (etudiant)",
        200,
        () => api().get(`/reports/download/${report._id}`).set(auth(actors.student.token))
      );
      const disposition = String(download.headers?.["content-disposition"] || "");
      const downloadedBytes = Buffer.isBuffer(download.body)
        ? download.body.length
        : String(download.text || "").length;
      ctx.check(
        "Le telechargement renvoie un fichier identifiable",
        disposition.includes("rapport") || downloadedBytes > 0,
        `content-disposition = ${disposition || "absent"}, taille = ${downloadedBytes}.`
      );

      const html = await ctx.step(
        "POST /reports/html/global/:projectId (etudiant)",
        201,
        () =>
          api()
            .post(`/reports/html/global/${project._id}`)
            .set(auth(actors.student.token))
            .send({})
      );
      const htmlReport = html.body?.data?.report;
      assert.ok(htmlReport?._id, "Rapport HTML global sans identifiant.");

      const htmlMeta = await ctx.step(
        "GET /reports/html/:id (etudiant)",
        200,
        () => api().get(`/reports/html/${htmlReport._id}`).set(auth(actors.student.token))
      );
      checkNoDataLoss(
        ctx,
        "Rapport HTML cree puis relu (id + type)",
        htmlReport,
        htmlMeta.body?.data,
        ["_id", "typeHTML"]
      );

      const htmlContent = await ctx.step(
        "GET /reports/html/content/:id (etudiant)",
        200,
        () =>
          api()
            .get(`/reports/html/content/${htmlReport._id}`)
            .set(auth(actors.student.token))
      );
      ctx.check(
        "Le contenu HTML genere est non vide",
        String(htmlContent.text || "").length > 0,
        `Taille du contenu : ${String(htmlContent.text || "").length} caracteres.`
      );

      // Encadrant non associe au projet.
      const outsiderCredentials = account("university_supervisor");
      if (PROVISION_DIRECT) {
        await provisionUser(outsiderCredentials);
        ctx.check(
          "Provisionnement encadrant non associe en base (V1, SEC-A2)",
          true,
          "Compte encadrant cree directement en base."
        );
      } else {
        await ctx.step("Inscription encadrant non associe", 201, () =>
          api().post("/api/auth/signup").send(outsiderCredentials)
        );
      }
      const outsiderSignin = await ctx.step("Connexion encadrant non associe", 200, () =>
        api()
          .post("/api/auth/signin")
          .send({ email: outsiderCredentials.email, password: outsiderCredentials.password })
      );
      const outsiderToken = outsiderSignin.body?.token;
      assert.ok(outsiderToken, "Jeton de l'encadrant non associe absent.");

      await ctx.probe(
        "GET versions par un encadrant non associe (doit etre refuse)",
        403,
        () =>
          api()
            .get(`/reports/versions/${project._id}`)
            .set(auth(outsiderToken)),
        { accesNonAutorise: true }
      );

      await ctx.probe(
        "GET versions sans jeton (doit etre refuse)",
        401,
        () => api().get(`/reports/versions/${project._id}`),
        { accesNonAutorise: true }
      );
    }
  );

  assert.equal(
    scenario.statut,
    "REUSSI",
    `${scenario.id} : ${scenario.statut} — ${scenario.incidents.join(" | ")}`
  );
});

// ---------------------------------------------------------------------------
// SC-07 — validations
// ---------------------------------------------------------------------------
test("SC-07 — validations", async () => {
  const scenario = await runScenario(
    {
      id: "SC-07",
      titre: "Validations",
      exigences: ["REL-MAT-01", "UTI-1", "UTI-2", "UTI-4"],
    },
    async (ctx) => {
      const actors = await createActors(ctx);
      const project = await createProject(ctx, actors, "SC-07");
      const sprint = await createSprint(ctx, actors, project, "SC-07");
      const story = await createUserStory(ctx, actors, sprint, "SC-07");
      const task = await createTask(ctx, actors, story, "SC-07");
      await markTaskDone(ctx, actors, task);

      const readDone = await ctx.step("GET tache Done avant validation", 200, () =>
        api().get(`/tasks/${task._id}`).set(auth(actors.student.token))
      );
      ctx.check(
        "La tache relue est Done",
        readDone.body?.data?.task?.status === "Done",
        `Statut relu : ${readDone.body?.data?.task?.status}.`
      );

      const companyValidation = await ctx.step(
        "POST validation par l'encadrant entreprise",
        201,
        () =>
          api()
            .post("/api/validations")
            .set(auth(actors.company_supervisor.token))
            .send({
              taskId: task._id,
              decision: "VALIDATED",
              comment: "Validation fictive entreprise.",
            })
      );
      const companyValidationId = companyValidation.body?.data?._id;
      assert.ok(companyValidationId, "Validation entreprise sans identifiant.");

      const listAfterCompany = await ctx.step(
        "GET validations de la tache (encadrant entreprise)",
        200,
        () =>
          api()
            .get(`/api/validations/task/${task._id}`)
            .set(auth(actors.company_supervisor.token))
      );
      const validations1 = listAfterCompany.body?.data || [];
      ctx.check(
        "La validation entreprise est relue",
        validations1.some(
          (item) =>
            String(item._id) === String(companyValidationId) &&
            item.decision === "VALIDATED"
        ),
        `Validations retournees : ${validations1.length}.`
      );

      const universityValidation = await ctx.step(
        "POST validation par l'encadrant universitaire",
        201,
        () =>
          api()
            .post("/api/validations")
            .set(auth(actors.university_supervisor.token))
            .send({
              taskId: task._id,
              decision: "VALIDATED",
              comment: "Validation fictive universitaire.",
            })
      );
      const universityValidationId = universityValidation.body?.data?._id;
      assert.ok(universityValidationId, "Validation universitaire sans identifiant.");

      const listAfterBoth = await ctx.step(
        "GET validations de la tache (apres deux validations)",
        200,
        () =>
          api()
            .get(`/api/validations/task/${task._id}`)
            .set(auth(actors.company_supervisor.token))
      );
      const validations2 = listAfterBoth.body?.data || [];
      ctx.check(
        "Les deux validations sont relues",
        validations2.length >= 2 &&
          validations2.some((item) => String(item._id) === String(companyValidationId)) &&
          validations2.some((item) => String(item._id) === String(universityValidationId)),
        `Validations retournees : ${validations2.length}.`
      );

      await ctx.probe(
        "POST validation par un etudiant (doit etre refuse)",
        403,
        () =>
          api()
            .post("/api/validations")
            .set(auth(actors.student.token))
            .send({ taskId: task._id, decision: "VALIDATED" }),
        { accesNonAutorise: true }
      );
    }
  );

  assert.equal(
    scenario.statut,
    "REUSSI",
    `${scenario.id} : ${scenario.statut} — ${scenario.incidents.join(" | ")}`
  );
});

// ---------------------------------------------------------------------------
// SC-RELANCE — redemarrage du serveur et relecture des donnees (V1)
// Active uniquement avec MEASURE_RESTART=1 ; le rejeu V0 reste inchange.
// ---------------------------------------------------------------------------
if (RESTART_ENABLED) {
  test("SC-RELANCE — redemarrage et relecture des donnees", async () => {
    const scenario = await runScenario(
      {
        id: "SC-RELANCE",
        titre: "Redemarrage et relecture des donnees",
        exigences: ["REL-MAT-01", "UTI-4"],
      },
      async (ctx) => {
        const actors = await createActors(ctx);
        const project = await createProject(ctx, actors, "SC-RELANCE");
        const sprint = await createSprint(ctx, actors, project, "SC-RELANCE");
        const story = await createUserStory(ctx, actors, sprint, "SC-RELANCE");
        const task = await createTask(ctx, actors, story, "SC-RELANCE");
        await markTaskDone(ctx, actors, task);

        const before = await ctx.step("GET /api/project (avant redemarrage)", 200, () =>
          api().get("/api/project").set(auth(actors.student.token))
        );
        checkNoDataLoss(
          ctx,
          "Projet relu avant redemarrage (id + titre)",
          project,
          before.body?.data?.project,
          ["_id", "title"]
        );

        const restartStartedAt = performance.now();
        let restartError = null;
        try {
          await stopServer();
          await startServer();
        } catch (error) {
          restartError = String(error.message).slice(0, 400);
        }
        const restartMs = Math.round(performance.now() - restartStartedAt);
        ctx.check(
          "Redemarrage du serveur",
          restartError === null,
          restartError === null
            ? `Serveur arrete puis relance en ${restartMs} ms`
            : `ECHEC : ${restartError}`
        );
        if (restartError !== null) return;

        const projectAfter = await ctx.step("GET /api/project (apres redemarrage)", 200, () =>
          api().get("/api/project").set(auth(actors.student.token))
        );
        checkNoDataLoss(
          ctx,
          "Projet relu apres redemarrage (id + titre)",
          project,
          projectAfter.body?.data?.project,
          ["_id", "title"]
        );

        const sprintAfter = await ctx.step("GET sprint apres redemarrage", 200, () =>
          api()
            .get(`/api/project/${project._id}/sprint/${sprint._id}`)
            .set(auth(actors.student.token))
        );
        checkNoDataLoss(
          ctx,
          "Sprint relu apres redemarrage (id + titre)",
          sprint,
          sprintAfter.body?.sprint,
          ["_id", "title"]
        );

        const storyAfter = await ctx.step("GET user story apres redemarrage", 200, () =>
          api()
            .get(`/api/project/sprint/${sprint._id}/userstory/${story._id}`)
            .set(auth(actors.student.token))
        );
        checkNoDataLoss(
          ctx,
          "User story relue apres redemarrage (id + nom)",
          story,
          storyAfter.body?.model,
          ["_id", "nom"]
        );

        const taskAfter = await ctx.step("GET tache apres redemarrage", 200, () =>
          api().get(`/tasks/${task._id}`).set(auth(actors.student.token))
        );
        const taskReread = taskAfter.body?.data?.task;
        checkNoDataLoss(
          ctx,
          "Tache relue apres redemarrage (id + titre)",
          task,
          taskReread,
          ["_id", "title"]
        );
        ctx.check(
          "La tache relue apres redemarrage est Done",
          taskReread?.status === "Done",
          `Statut relu : ${taskReread?.status}.`
        );

        const dashboardAfter = await ctx.step("GET /api/dashboard apres redemarrage", 200, () =>
          api().get("/api/dashboard").set(auth(actors.student.token))
        );
        ctx.check(
          "Tableau de bord apres redemarrage : la tache est comptee",
          Number(dashboardAfter.body?.data?.stats?.totalTasks) >= 1,
          `totalTasks = ${dashboardAfter.body?.data?.stats?.totalTasks}.`
        );
      }
    );

    assert.equal(
      scenario.statut,
      "REUSSI",
      `${scenario.id} : ${scenario.statut} — ${scenario.incidents.join(" | ")}`
    );
  });
}

// ---------------------------------------------------------------------------
// Synthese et preuves
// ---------------------------------------------------------------------------
function buildSummary() {
  const scenarios = evidence.scenarios.filter((item) => item.id !== "SC-RELANCE");
  const relance = evidence.scenarios.find((item) => item.id === "SC-RELANCE") || null;
  const executes = scenarios.length;
  const reussis = scenarios.filter((item) => item.statut === "REUSSI");
  const fonctionnels = scenarios.filter(
    (item) => item.statut_fonctionnel === "REUSSI"
  );
  const etapes = scenarios.flatMap((item) => item.etapes);
  const etapesReussies = etapes.filter((item) => item.statut === "PASS").length;
  const reussisDuree =
    reussis.length > 0
      ? Math.round(
          reussis.reduce((total, item) => total + item.duree_ms, 0) / reussis.length
        )
      : null;
  const reussisRequetes =
    reussis.length > 0
      ? Math.round(
          (reussis.reduce((total, item) => total + item.requetes, 0) /
            reussis.length) *
            100
        ) / 100
      : null;

  const pertes = scenarios.flatMap((item) => item.pertes_donnees);
  const acces = scenarios.flatMap((item) => item.acces_non_autorises);
  const relanceEtapes = relance ? relance.etapes : [];

  return {
    sc_relance: relance
      ? {
          libelle: "SC-RELANCE — presenté à part (ajout V1, hors SC-01 à SC-07)",
          id: relance.id,
          titre: relance.titre,
          statut: relance.statut,
          statut_fonctionnel: relance.statut_fonctionnel,
          duree_ms: relance.duree_ms,
          requetes: relance.requetes,
          etapes_reussies: relanceEtapes.filter((item) => item.statut === "PASS").length,
          etapes_executees: relanceEtapes.length,
          incidents: relance.incidents,
          pertes_donnees: relance.pertes_donnees,
          acces_non_autorises: relance.acces_non_autorises,
        }
      : null,
    rel_mat_01: {
      libelle: "Scenarios SC-01 a SC-07 — creer puis relire",
      scenarios_reussis: reussis.length,
      scenarios_executes: executes,
      etapes_reussies: etapesReussies,
      etapes_executees: etapes.length,
      requetes: scenarios.reduce((total, item) => total + item.requetes, 0),
    },
    uti_1: {
      libelle: "Taux de reussite des scenarios",
      reussis: reussis.length,
      executes,
      taux: executes > 0 ? `${Math.round((reussis.length / executes) * 1000) / 10} %` : "N/A",
      fonctionnellement_reussis: fonctionnels.length,
      fonctionnellement_executes: executes,
      taux_fonctionnel:
        executes > 0
          ? `${Math.round((fonctionnels.length / executes) * 1000) / 10} %`
          : "N/A",
    },
    uti_2: {
      libelle: "Duree moyenne et requetes moyennes des scenarios reussis",
      scenarios_reussis: reussis.length,
      duree_moyenne_ms: reussisDuree,
      requetes_moyennes: reussisRequetes,
    },
    uti_4: {
      libelle: "Pertes de donnees et acces non autorises observes",
      pertes_donnees: pertes,
      acces_non_autorises: acces,
      note:
        "Constat sans seuil ; donnees fictives ; SEC-C1 reste mesure par Emna.",
    },
    non_mesurables: evidence.non_mesurables,
  };
}

function writeEvidence() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const synthese = buildSummary();
  const payload = { ...evidence, synthese };
  const jsonPath = path.join(OUT_DIR, `scenarios-${LABEL}-resultats.json`);
  const mdPath = path.join(OUT_DIR, `scenarios-${LABEL}-resume.md`);

  fs.writeFileSync(jsonPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  const lines = [];
  lines.push(`# Scenarios fonctionnels SC-01 a SC-07 — ${TAG}`);
  lines.push("");
  lines.push(`- Date : ${evidence.date}`);
  lines.push(`- Version : ${TAG} (commit \`${COMMIT}\`)`);
  lines.push(
    `- Environnement : Node ${evidence.environnement.node}, ${evidence.environnement.plateforme}, port ${evidence.environnement.port}, base \`${evidence.environnement.base}\``
  );
  lines.push(`- Backend : ${BACKEND_NOTE}`);
  lines.push("");
  const standard = evidence.scenarios.filter((item) => item.id !== "SC-RELANCE");
  const relance = evidence.scenarios.find((item) => item.id === "SC-RELANCE") || null;
  lines.push("## Tableau des scenarios SC-01 a SC-07");
  lines.push("");
  lines.push("| Scenario | Titre | Statut | Statut fonctionnel | Duree (ms) | Requetes | Incidents |");
  lines.push("|---|---|---|---|---:|---:|---:|");
  for (const item of standard) {
    lines.push(
      `| ${item.id} | ${escapeCell(item.titre)} | ${item.statut} | ${item.statut_fonctionnel} | ${item.duree_ms} | ${item.requetes} | ${item.incidents.length} |`
    );
  }
  lines.push("");
  if (relance) {
    lines.push("## SC-RELANCE — presenté à part (ajout V1, hors SC-01 a SC-07)");
    lines.push("");
    lines.push("| Scenario | Titre | Statut | Statut fonctionnel | Duree (ms) | Requetes | Etapes | Incidents |");
    lines.push("|---|---|---|---|---:|---:|---:|---:|");
    lines.push(
      `| ${relance.id} | ${escapeCell(relance.titre)} | ${relance.statut} | ${relance.statut_fonctionnel} | ${relance.duree_ms} | ${relance.requetes} | ${relance.etapes.filter((e) => e.statut === "PASS").length}/${relance.etapes.length} | ${relance.incidents.length} |`
    );
    lines.push("");
  }

  lines.push("## Synthese des indicateurs");
  lines.push("");
  lines.push(
    `- **REL-MAT-01** (sur ces scenarios) : **${synthese.rel_mat_01.scenarios_reussis}/${synthese.rel_mat_01.scenarios_executes}** scenarios reussis ; **${synthese.rel_mat_01.etapes_reussies}/${synthese.rel_mat_01.etapes_executees}** etapes conformes ; ${synthese.rel_mat_01.requetes} requetes HTTP.`
  );
  lines.push(
    `- **UTI-1** : **${synthese.uti_1.taux}** (${synthese.uti_1.reussis}/${synthese.uti_1.executes}). Taux fonctionnel (hors anomalie de securite) : ${synthese.uti_1.taux_fonctionnel} (${synthese.uti_1.fonctionnellement_reussis}/${synthese.uti_1.fonctionnellement_executes}).`
  );
  lines.push(
    `- **UTI-2** : duree moyenne **${synthese.uti_2.duree_moyenne_ms ?? "à mesurer"} ms** et **${synthese.uti_2.requetes_moyennes ?? "à mesurer"} requetes** par scenario reussi (${synthese.uti_2.scenarios_reussis} scenario(s)).`
  );
  lines.push(
    `- **UTI-4** : **${synthese.uti_4.pertes_donnees.length}** perte(s) de donnees observee(s) et **${synthese.uti_4.acces_non_autorises.length}** acces non autorise(s) observe(s) pendant les scenarios.`
  );
  lines.push("");
  lines.push("## Anomalies et incidents");
  lines.push("");
  const anomalies = standard.filter((item) => item.statut !== "REUSSI");
  if (anomalies.length === 0) {
    lines.push("Aucune anomalie sur les scenarios SC-01 a SC-07.");
  } else {
    for (const item of anomalies) {
      lines.push(`### ${item.id} — ${item.titre} : ${item.statut}`);
      lines.push("");
      if (item.incidents.length === 0) {
        lines.push("- Aucun incident detaille.");
      } else {
        for (const incident of item.incidents) lines.push(`- ${incident}`);
      }
      lines.push("");
    }
  }
  if (relance) {
    lines.push(`### SC-RELANCE — presenté à part : ${relance.statut}`);
    lines.push("");
    if (relance.incidents.length === 0) {
      lines.push("- Aucun incident.");
    } else {
      for (const incident of relance.incidents) lines.push(`- ${incident}`);
    }
    lines.push("");
  }

  lines.push("## UTI-4 — pertes et acces non autorises");
  lines.push("");
  if (synthese.uti_4.pertes_donnees.length === 0) {
    lines.push("- Pertes de donnees : aucune (toutes les relectures sont identiques).");
  } else {
    for (const perte of synthese.uti_4.pertes_donnees) {
      lines.push(
        `- Perte de donnees — ${perte.scenario} / ${perte.relecture} : champs ${perte.champs.join(", ")}.`
      );
    }
  }
  if (synthese.uti_4.acces_non_autorises.length === 0) {
    lines.push("- Acces non autorises : aucun observe.");
  } else {
    for (const acces of synthese.uti_4.acces_non_autorises) {
      lines.push(
        `- Acces non autorise — ${acces.scenario} : \`${acces.sonde}\` a renvoye HTTP ${acces.http} au lieu de ${acces.attendu}.`
      );
    }
  }
  lines.push("");
  lines.push(`## Indicateurs non mesurables — ${TAG}`);
  lines.push("");
  for (const item of evidence.non_mesurables) {
    lines.push(`- **${item.indicateur}** : ${item.raison}`);
  }
  lines.push("");
  lines.push("## Limites");
  lines.push("");
  for (const limit of evidence.limites) lines.push(`- ${limit}`);
  lines.push("");

  fs.writeFileSync(mdPath, `${lines.join("\n")}\n`, "utf8");
  return { jsonPath, mdPath };
}
