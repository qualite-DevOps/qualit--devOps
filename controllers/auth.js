import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import { logRequestEvent } from "../utils/securityLogger.js";

export const signup = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  // The role is never taken from the request body: a public signup can only
  // create a student account, whatever the client sends (SEC-05).
  const newUser = await User.create({
    email,
    password: hashedPassword,
    role: "student",
  });

  res.status(201).json({
    status: "success",
    message: "User created successfully. Please sign in.",
  });
});

// Un seul evenement, identique pour un email inconnu et un mauvais mot de passe (P18).
const rejectLogin = (req, next) => {
  logRequestEvent(req, {
    event: "auth.login.failure",
    level: "warn",
    statusCode: 401,
  });
  return next(new AppError("Invalid credentials", 401));
};

export const signin = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email });
  if (!user) {
    return rejectLogin(req, next);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return rejectLogin(req, next);
  }

  const token = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  logRequestEvent(req, {
    event: "auth.login.success",
    level: "info",
    statusCode: 200,
    userId: user._id,
  });

  res.status(200).json({
    status: "success",
    userId: user._id,
    token: token,
  });
});
