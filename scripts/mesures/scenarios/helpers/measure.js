// ---------------------------------------------------------------------------
// Helpers de mesure V0 : demarrage du backend patche, appels HTTP, preuves.
// Aucun mot de passe ni jeton n'est ecrit dans les fichiers de preuve.
// ---------------------------------------------------------------------------
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import path from "node:path";
import { pathToFileURL } from "node:url";
import request from "supertest";

export const APP_DIR = process.env.APP_DIR || process.cwd();
export const PORT = Number(process.env.PORT || 5001);
export const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
export const OUT_DIR =
  process.env.MEASURE_OUT_DIR ||
  path.resolve(APP_DIR, "docs/mesures/v0/fiabilite");
export const RUN_ID = `${Date.now()}-${randomBytes(3).toString("hex")}`;
export const LABEL = process.env.MEASURE_LABEL || "v0";
export const TAG = process.env.MEASURE_TAG || "v0-baseline";
export const COMMIT =
  process.env.MEASURE_COMMIT || "df92883b4dcda14fa0e98e04ef31ef2eedebcd87";

const PASSWORD = `M-${randomBytes(10).toString("hex")}`;

let server = null;
let serverLogs = [];

export const api = () => request(BASE_URL);

export function uniqueEmail(role) {
  return `mesure-${LABEL}-${role}-${RUN_ID}@example.com`;
}

export function account(role) {
  // Suffixe supplementaire : deux tests du meme processus peuvent demander
  // le meme role sans provoquer un doublon (HTTP 409) dans la base de mesure.
  const localId = randomBytes(4).toString("hex");
  return {
    email: `mesure-${LABEL}-${role}-${RUN_ID}-${localId}@example.com`,
    password: PASSWORD,
    role,
  };
}

let provisionCtx = null;

// Creation directe en base (V1 : l'API refuse l'auto-attribution des roles,
// correctif SEC-A2). Utilise uniquement quand MEASURE_PROVISION_SUPERVISORS=db.
export async function provisionUser({ email, password, role }) {
  if (!provisionCtx) {
    const requireFromApp = createRequire(path.join(APP_DIR, "package.json"));
    const mongoose = requireFromApp("mongoose");
    const bcrypt = requireFromApp("bcrypt");
    const { default: User } = await import(
      pathToFileURL(path.join(APP_DIR, "models", "User.js")).href
    );
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.DATABASE_URL);
    }
    provisionCtx = { mongoose, bcrypt, User };
  }
  const hashed = await provisionCtx.bcrypt.hash(password, 10);
  return provisionCtx.User.create({ email, password: hashed, role });
}

export async function closeProvisioning() {
  if (!provisionCtx) return;
  await provisionCtx.mongoose.disconnect();
  provisionCtx = null;
}

export function messageOf(response) {
  const body = response && response.body;
  if (body && typeof body === "object" && typeof body.message === "string") {
    return body.message.slice(0, 400);
  }
  if (typeof body === "string") return body.slice(0, 400);
  return "";
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

export async function startServer() {
  if (server) return;
  // Sans ce garde-fou, un serveur deja lance sur le port repondrait 200 et
  // le test de redemarrage mesurerait l'ancien processus, pas le nouveau.
  if (await portIsListening()) {
    throw new Error(
      `Le port ${PORT} est deja utilise. Arretez le serveur existant avant la mesure : ` +
        `le redemarrage et la persistance seraient mesures sur le mauvais processus.`
    );
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET est requis pour la mesure (secret aleatoire).");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL est requis pour la mesure (base dediee).");
  }

  serverLogs = [];
  const child = spawn(process.execPath, ["server.js"], {
    cwd: APP_DIR,
    env: {
      ...process.env,
      PORT: String(PORT),
      NODE_ENV: "measure",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => serverLogs.push(chunk.toString()));
  child.stderr.on("data", (chunk) => serverLogs.push(chunk.toString()));

  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(
        `Le backend s'est arrete au demarrage (code ${child.exitCode}).\n` +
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
  throw new Error(
    `Le backend n'a pas repondu HTTP 200 sur ${BASE_URL}/ en 15 s.\n` +
      serverLogs.join("").slice(-3000)
  );
}

export async function stopServer() {
  if (!server) return;
  const child = server;
  server = null;
  if (child.exitCode !== null) return;

  await new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    child.once("exit", finish);
    child.kill("SIGTERM");
    setTimeout(() => {
      if (child.exitCode === null) child.kill("SIGKILL");
      finish();
    }, 5000);
  });
}

export async function restartServer() {
  // Horloge monotone : un ajustement NTP ne doit pas produire une duree negative.
  const startedAt = performance.now();
  await stopServer();
  await startServer();
  return Math.round(performance.now() - startedAt);
}

export function serverLogTail(size = 3000) {
  return serverLogs.join("").slice(-size);
}

function escapeCell(value) {
  return String(value ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .slice(0, 300);
}

export function writeEvidence(evidence) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const jsonPath = path.join(OUT_DIR, "rel-mat-01-tf-01-resultats.json");
  const mdPath = path.join(OUT_DIR, "rel-mat-01-tf-01-resume.md");

  fs.writeFileSync(jsonPath, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");

  const lines = [];
  lines.push("# REL-MAT-01 et REL-TF-01 — Resultats V0");
  lines.push("");
  lines.push(`- Date : ${evidence.date}`);
  lines.push(`- Version : ${TAG} (commit \`${COMMIT}\`)`);
  lines.push(
    `- Environnement : Node ${evidence.environnement.node}, ${evidence.environnement.plateforme}`
  );
  lines.push(
    `- Backend : port ${evidence.environnement.port}, base \`pfe_tracker_v0_measure\`, code V0 avec correctif d'import`
  );
  lines.push("");

  const mat = evidence.rel_mat_01;
  if (mat) {
    lines.push("## REL-MAT-01 — creer puis relire avec persistance");
    lines.push("");
    lines.push(
      `Resultat : **${mat.reussis}/${mat.total} etapes conformes** — scenario ${mat.scenario_reussi ? "REUSSI" : "ECHOUE"}.`
    );
    lines.push("");
    lines.push("| Etape | Attendu | HTTP | Statut | Message |");
    lines.push("|---|---:|---:|---|---|");
    for (const step of mat.etapes) {
      lines.push(
        `| ${escapeCell(step.etape)} | ${step.attendu ?? ""} | ${step.http ?? ""} | ${step.statut} | ${escapeCell(step.message)} |`
      );
    }
    lines.push("");
  }

  const tf = evidence.rel_tf_01;
  if (tf) {
    lines.push("## REL-TF-01 — erreurs fonctionnelles");
    lines.push("");
    lines.push(
      `Resultat : **${tf.cas_conformes}/${tf.total_cas} cas conformes** — **${tf.reponses_500_evitables} reponse(s) 500 evitables**.`
    );
    lines.push("");
    lines.push(
      "| Categorie | Route | Attendu | HTTP | Statut | Serveur OK apres | Message |"
    );
    lines.push("|---|---|---:|---:|---|---|---|");
    for (const item of tf.cas) {
      lines.push(
        `| ${escapeCell(item.categorie)} | \`${escapeCell(item.route)}\` | ${item.attendu} | ${item.http} | ${item.conforme ? "PASS" : "ANOMALIE"} | ${item.serveur_operationnel ? "oui" : "non"} | ${escapeCell(item.message)} |`
      );
    }
    lines.push("");
    lines.push("### Cas INFO — JWT expire");
    lines.push("");
    const info = tf.jwt_expire_info;
    if (info) {
      lines.push(
        `HTTP ${info.http} — ${escapeCell(info.message)}. Ce cas est informatif : la mesure des jetons est couverte par SEC-A1.`
      );
    }
    lines.push("");
    lines.push("### Cas INFO — JWT malforme");
    lines.push("");
    const malformed = tf.jwt_malforme_info;
    if (malformed) {
      lines.push(
        `HTTP ${malformed.http} — ${escapeCell(malformed.message)}. Ce cas est informatif : la mesure des jetons est couverte par SEC-A1.`
      );
    }
    lines.push("");
  }

  lines.push("## Anomalies constatees");
  lines.push("");
  if (evidence.anomalies.length === 0) {
    lines.push("Aucune anomalie sur les cas mesures.");
  } else {
    for (const anomaly of evidence.anomalies) lines.push(`- ${anomaly}`);
  }
  lines.push("");
  lines.push("## Limites");
  lines.push("");
  for (const limit of evidence.limites) lines.push(`- ${limit}`);
  lines.push("");

  fs.writeFileSync(mdPath, `${lines.join("\n")}\n`, "utf8");
  return { jsonPath, mdPath };
}
