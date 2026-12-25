import AppError from "../utils/appError.js";
import { ZodError } from "zod";
import { MulterError } from "multer";
import { logRequestEvent } from "../utils/securityLogger.js";

const JWT_MESSAGES = {
  TokenExpiredError: "Your session has expired. Please log in again.",
  JsonWebTokenError: "Invalid or malformed token. Please log in again.",
  NotBeforeError: "Invalid or malformed token. Please log in again.",
};

const fromZod = (err) => {
  const errors = err.issues.map((issue) => `${issue.path[0]}: ${issue.message}`);
  return new AppError(`Validation failed: ${errors.join(". ")}`, 400);
};

const fromMulter = (err) =>
  err.code === "LIMIT_FILE_SIZE"
    ? new AppError("Le fichier dépasse la taille maximale autorisée de 10 Mo.", 413)
    : new AppError("Requête de téléversement invalide.", 400);

const fromMongooseValidation = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  return new AppError(`Validation failed: ${errors.join(". ")}`, 400);
};

const DUPLICATE_MESSAGES = {
  email: () => "Email already exists. Please use another email!",
  title: (value) => `Sprint with title "${value}" already exists for this project!`,
  student: () => "This student already has a project!",
};

const fromDuplicateKey = (err) => {
  const field = Object.keys(err.keyPattern)[0];
  const build = Object.hasOwn(DUPLICATE_MESSAGES, field)
    ? DUPLICATE_MESSAGES[field]
    : () => `Duplicate value for field: ${field}. Please use another value.`;
  return new AppError(build(err.keyValue[field]), 409);
};

const toClientError = (err) => {
  if (err.code === 11000) return fromDuplicateKey(err);
  if (Object.hasOwn(JWT_MESSAGES, err.name)) {
    return new AppError(JWT_MESSAGES[err.name], 401);
  }
  if (err instanceof ZodError) return fromZod(err);
  if (err instanceof MulterError) return fromMulter(err);
  if (err.name === "ValidationError") return fromMongooseValidation(err);
  if (err.name === "CastError") {
    return new AppError(`Invalid value for field "${err.path}": ${err.value}.`, 400);
  }
  return err;
};

const globalErrorHandler = (err, req, res, next) => {
  const error = toClientError(err);
  const statusCode = error.statusCode || 500;

  // Journalise uniquement les erreurs serveur (5xx), sans message ni pile (P18).
  if (statusCode >= 500) {
    logRequestEvent(req, {
      event: "security.request.error",
      level: "error",
      statusCode,
      errorName: err.name,
    });
  }

  res.status(statusCode).json({
    status: "error",
    message: error.message || "Something went wrong!",
  });
};

export default globalErrorHandler;
