import dotenv from "dotenv";
dotenv.config();
import express from "express";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import meetingsRoutes from "./routes/meetingRoutes.js";
import projectRoutes from "./routes/project.js";
import userStoryRoutes from "./routes/userStory.js";
import globalErrorHandler from "./middlewares/errorHandler.js";
import reportsRoutes from "./routes/reports.routes.js";
import swaggerDocs from "./swagger.js";
import sprintRoutes from "./routes/sprint.js";
import taskRouter from "./routes/task.js";
import dashboardRoutes from "./routes/dashboard.js";
import validationRoutes from "./routes/validations.js";
import { requestIdMiddleware } from "./utils/securityLogger.js";
import { healthCheck } from "./controllers/healthController.js";

const app = express();

// Configuration HTTP de sécurité (P17), appliquée avant Swagger UI et les routes.
// La directive upgrade-insecure-requests est retirée pour ne pas casser Swagger UI en HTTP local.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        upgradeInsecureRequests: null,
      },
    },
  })
);
app.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
  );
  next();
});

// Identifiant de requete interne pour la journalisation de securite (P18).
app.use(requestIdMiddleware);

app.use(express.json());
swaggerDocs(app);
app.get("/", (req, res) => {
  res.json({ message: "YES!" });
});
app.get("/health", healthCheck);

app.use("/api/auth", authRoutes);
app.use("/meetings", meetingsRoutes);
app.use("/reports", reportsRoutes);
app.use("/api/project", projectRoutes);
app.use("/api/project/:id/sprint", sprintRoutes);
app.use("/api/project/sprint/:id_sprint/userstory", userStoryRoutes);
app.use("/tasks", taskRouter);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/validations", validationRoutes);

app.use(globalErrorHandler);

export default app;
