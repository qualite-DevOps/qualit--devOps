import { randomUUID } from "crypto";

// Niveaux acceptes : tout niveau inattendu retombe sur "info".
const ALLOWED_LEVELS = new Set(["info", "warn", "error"]);

// Nettoie une valeur textuelle pour empecher l'injection de lignes dans les logs.
const clean = (value) => String(value).replace(/[\r\n]+/g, " ");

// Attribue un identifiant de requete interne, sans faire confiance au client.
export const requestIdMiddleware = (req, res, next) => {
  req.requestId = randomUUID();
  next();
};

// Route sans query string ni fragment.
export const getRoute = (req) => {
  const raw = req && (req.originalUrl || req.url);
  if (typeof raw !== "string") return undefined;
  const route = raw.split("?")[0].split("#")[0];
  return route || undefined;
};

// Identifiant utilisateur uniquement (jamais l'email ni le nom).
export const getUserId = (req) => {
  const id = req && req.auth && req.auth.userId;
  return id !== undefined && id !== null && id !== "" ? clean(id) : undefined;
};

// Ecrit un evenement JSON structure sur stdout (info/warn) ou stderr (error).
// Seuls les champs ci-dessous sont serialises : aucun corps, header, cookie,
// token, mot de passe ou email ne peut etre journalise via cette fonction.
export function logSecurityEvent({
  event,
  level = "info",
  statusCode,
  requestId,
  method,
  route,
  userId,
  errorName,
} = {}) {
  const safeLevel = ALLOWED_LEVELS.has(level) ? level : "info";
  const entry = {
    timestamp: new Date().toISOString(),
    level: safeLevel,
    event: clean(event || "unknown"),
  };

  if (Number.isInteger(statusCode)) entry.statusCode = statusCode;
  if (requestId) entry.requestId = clean(requestId);
  if (method) entry.method = clean(method).toUpperCase();
  if (route) entry.route = clean(route);
  if (userId) entry.userId = clean(userId);
  if (errorName) entry.errorName = clean(errorName);

  const line = `${JSON.stringify(entry)}\n`;
  if (safeLevel === "error") {
    process.stderr.write(line);
  } else {
    process.stdout.write(line);
  }
  return entry;
}

// Raccourci : construit l'evenement a partir de la requete HTTP.
export function logRequestEvent(req, { event, level, statusCode, userId, errorName } = {}) {
  return logSecurityEvent({
    event,
    level,
    statusCode,
    requestId: req && req.requestId,
    method: req && req.method,
    route: getRoute(req),
    userId: userId !== undefined && userId !== null && userId !== "" ? userId : getUserId(req),
    errorName,
  });
}
