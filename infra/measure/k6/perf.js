// ---------------------------------------------------------------------------
// PERF-1 — Campagne k6 sur le backend (rejouable a l'identique entre V0 et V1)
//
// Cinq endpoints mesures :
//   GET /                              (public)
//   GET /meetings                      (etudiant)
//   GET /tasks                         (etudiant)
//   GET /api/dashboard                 (superviseur)
//   GET /api/project/supervisor/all    (superviseur)
//
// Les comptes sont crees dans setup() ; aucun jeton ni mot de passe n'est
// ecrit dans le script ni dans le rapport.
//
// Profils (PROFILE) :
//   load       5 VU pendant 1 minute            (defaut)
//   sequential 1 VU, 30 iterations (30 req/endpoint)
//
// Exemple :
//   k6 run -e BASE_URL=http://localhost:5001 -e PROFILE=load \
//     --summary-export docs/mesures/v0/performance/k6-v0-<date>.json \
//     infra/measure/k6/perf-v0.js
// ---------------------------------------------------------------------------
import http from "k6/http";
import { check, fail } from "k6";
import { Trend, Rate, Counter } from "k6/metrics";

const BASE_URL = (__ENV.BASE_URL || "http://localhost:5001").replace(/\/$/, "");
const PROFILE = (__ENV.PROFILE || "load").toLowerCase();
const VUS = Number(__ENV.VUS || 5);
const DURATION = __ENV.DURATION || "1m";
const ITERATIONS = Number(__ENV.ITERATIONS || 30);

if (!["load", "sequential"].includes(PROFILE)) {
  throw new Error(`PROFILE inconnu : ${PROFILE} (attendu : load ou sequential)`);
}

export const options =
  PROFILE === "sequential"
    ? {
        scenarios: {
          sequential: {
            executor: "per-vu-iterations",
            vus: 1,
            iterations: ITERATIONS,
            maxDuration: __ENV.MAX_DURATION || "10m",
          },
        },
      }
    : {
        scenarios: {
          load: {
            executor: "constant-vus",
            vus: VUS,
            duration: DURATION,
          },
        },
      };

const ENDPOINTS = [
  { name: "home", path: "/", token: null },
  { name: "meetings", path: "/meetings", token: "student" },
  { name: "tasks", path: "/tasks", token: "student" },
  { name: "dashboard", path: "/api/dashboard", token: "supervisor" },
  {
    name: "projects_supervisor",
    path: "/api/project/supervisor/all",
    token: "supervisor",
  },
];

const durationTrends = {};
const errorRates = {};
const requestCounts = {};
for (const endpoint of ENDPOINTS) {
  durationTrends[endpoint.name] = new Trend(`dur_${endpoint.name}`, true);
  errorRates[endpoint.name] = new Rate(`err_${endpoint.name}`);
  requestCounts[endpoint.name] = new Counter(`req_${endpoint.name}`);
}

function requestJson(method, path, body, token) {
  const params = { headers: { "Content-Type": "application/json" } };
  if (token) params.headers.Authorization = `Bearer ${token}`;
  return http.request(method, `${BASE_URL}${path}`, body ? JSON.stringify(body) : null, params);
}

function signinAccount(email, password, label) {
  const signin = requestJson("POST", "/api/auth/signin", { email, password });
  if (signin.status !== 200) {
    fail(`Connexion du compte ${label} impossible : HTTP ${signin.status} ${signin.body}`);
  }
  const payload = signin.json();
  if (!payload || !payload.token) {
    fail(`Reponse de connexion ${label} sans jeton.`);
  }
  return { token: payload.token, userId: payload.userId };
}

function createAccount(role, suffix, password) {
  const email = `k6-${role}-${suffix}@example.com`;
  const signup = requestJson("POST", "/api/auth/signup", { email, password, role });
  if (signup.status !== 201) {
    fail(`Creation du compte ${role} impossible : HTTP ${signup.status} ${signup.body}`);
  }
  return signinAccount(email, password, role);
}

export function setup() {
  const home = http.get(`${BASE_URL}/`, { tags: { endpoint: "home" } });
  if (home.status !== 200) {
    fail(
      `Backend injoignable ou non pret : GET ${BASE_URL}/ = HTTP ${home.status}. ` +
        `Demarrez le backend V0 (PORT=5001) et verifiez GET / = 200 avant la campagne.`
    );
  }

  const suffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  // Mot de passe genere a l'execution, jamais ecrit dans un fichier.
  const password = `K6-${Math.random().toString(36).slice(2)}-${Math.random()
    .toString(36)
    .slice(2)}`;

  const student = createAccount("student", suffix, password);
  // V1 (SEC-A2) refuse l'auto-attribution du role encadrant par signup.
  // Le compte encadrant peut alors etre cree directement en base par
  // k6-campagne.sh (MEASURE_PROVISION_SUPERVISORS=db) puis connecte ici.
  const supervisor =
    __ENV.K6_SUPERVISOR_EMAIL && __ENV.K6_SUPERVISOR_PASSWORD
      ? signinAccount(
          __ENV.K6_SUPERVISOR_EMAIL,
          __ENV.K6_SUPERVISOR_PASSWORD,
          "company_supervisor"
        )
      : createAccount("company_supervisor", suffix, password);

  // Verification des droits : les routes etudiant et superviseur doivent
  // repondre 200 avant de compter les mesures de performance.
  const checks = [
    ["/meetings", student.token],
    ["/tasks", student.token],
    ["/api/dashboard", supervisor.token],
    ["/api/project/supervisor/all", supervisor.token],
  ];
  for (const [path, token] of checks) {
    const response = requestJson("GET", path, null, token);
    if (response.status !== 200) {
      fail(
        `Preflight ${path} = HTTP ${response.status} (200 attendu). ` +
          `La campagne serait invalide ; verifiez la base et les comptes de mesure.`
      );
    }
  }

  return { studentToken: student.token, supervisorToken: supervisor.token };
}

export default function (data) {
  for (const endpoint of ENDPOINTS) {
    const token =
      endpoint.token === "student"
        ? data.studentToken
        : endpoint.token === "supervisor"
          ? data.supervisorToken
          : null;

    const response = http.get(`${BASE_URL}${endpoint.path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      tags: { endpoint: endpoint.name, profile: PROFILE },
    });

    durationTrends[endpoint.name].add(response.timings.duration);
    requestCounts[endpoint.name].add(1);
    const ok = check(response, {
      [`${endpoint.name}: HTTP 200`]: (r) => r.status === 200,
    });
    errorRates[endpoint.name].add(!ok);
  }
}
