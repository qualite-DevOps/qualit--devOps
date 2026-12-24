import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import { logRequestEvent } from "../utils/securityLogger.js";

// Journalise un refus d'acces 401/403 puis transmet l'erreur existante (P18).
const denyAccess = (req, next, error) => {
  logRequestEvent(req, {
    event: "auth.access.denied",
    level: "warn",
    statusCode: error.statusCode,
  });
  return next(error);
};


export const loggedMiddleware = catchAsync(async (req, res, next) => {
  // get token
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return denyAccess(
      req,
      next,
      new AppError("You are not logged in. Please log in to get access.", 401)
    );
  }

  // verify token
  let decodedToken;
  try {
    decodedToken = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    // A token problem is an authentication failure, never an internal error
    if (err.name === "TokenExpiredError") {
      return denyAccess(
        req,
        next,
        new AppError("Your session has expired. Please log in again.", 401)
      );
    }
    if (err.name === "JsonWebTokenError" || err.name === "NotBeforeError") {
      return denyAccess(
        req,
        next,
        new AppError("Invalid or malformed token. Please log in again.", 401)
      );
    }
    return next(err);
  }

  const userId = decodedToken.userId;
  if (!userId) {
    return denyAccess(
      req,
      next,
      new AppError("Invalid or malformed token. Please log in again.", 401)
    );
  }

  // check if user still exists
  const user = await User.findById(userId);
  if (!user) {
    return next(
      new AppError("The user belonging to this token no longer exists.", 404)
    );
  }

  // grant access
  req.auth = {
    userId: userId,
    role: user.role,
  };
  next();
});

export const isStudent = (req, res, next) => {
  if (req.auth.role === "student") {
    next();
  } else {
    denyAccess(req, next, new AppError("Access forbidden: Students only!", 403));
  }
};

export const isSupervisor = (req, res, next) => {
  if (
    req.auth.role === "university_supervisor" ||
    req.auth.role === "company_supervisor"
  ) {
    next();
  } else {
    denyAccess(req, next, new AppError("Access forbidden: Supervisors only!", 403));
  }
};



export const isStudentOrSupervisor = (req, res, next) => {
  const role = req.auth && req.auth.role;
  if (
    role === "student" ||
    role === "university_supervisor" ||
    role === "company_supervisor"
  ) {
    return next();
  }
  return denyAccess(
    req,
    next,
    new AppError("Access forbidden: Students and supervisors only!", 403)
  );
};

export const isUniversitySupervisor = (req, res, next) => {
    if (req.auth && req.auth.role === "university_supervisor") {
        return next();
    }
    return denyAccess(
        req,
        next,
        new AppError("Access forbidden: University supervisors only!", 403)
    );
};

export const isProjectMember = (req, res, next) => {
  const roles = ["student", "university_supervisor", "company_supervisor"];
  if (roles.includes(req.auth?.role)) return next();
  return next(new AppError("Access forbidden: Students and supervisors only!", 403));
};
