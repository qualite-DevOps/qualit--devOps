import Project from "../models/Project.js";
import Sprint from "../models/Sprint.js";
import { UserStory } from "../models/userStory.js";
import Task from "../models/Task.js";
import Meeting from "../models/Meeting.js";
import { ReportHTML } from "../models/reportHTML.model.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";

// student Dashboard
export const getStudentDashboard = catchAsync(async (req, res, next) => {
  const studentId = req.auth.userId;

  const project = await Project.findOne({ student: studentId })
    .populate("sprints")
    .populate("userStories");

  if (!project) return next(new AppError("Project not found", 404));

  // tasks stats: stories linked to the project and stories attached to its sprints
  const sprints = await Sprint.find({ project: project._id }).select("_id");
  const sprintStories = await UserStory.find({
    sprint: { $in: sprints.map((sprint) => sprint._id) },
  }).select("_id");
  const storyIds = new Map();
  for (const story of project.userStories) {
    storyIds.set(story._id.toString(), story._id);
  }
  for (const story of sprintStories) {
    storyIds.set(story._id.toString(), story._id);
  }

  const tasks = await Task.find({ userStory: { $in: [...storyIds.values()] } });
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "Done").length;
  const standbyTasks = tasks.filter((t) => t.status === "Standby").length;
  const percentDone = totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0;

  // record of meetings & reports
  const meetings = await Meeting.find({ project: project._id })
    .sort({ date: -1 })
    .limit(5);
  const reports = await ReportHTML.find({ project: project._id })
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    status: "success",
    role: "student",
    data: {
      project,
      stats: {
        totalTasks,
        doneTasks,
        standbyTasks,
        percentDone,
      },
      record: {
        meetings,
        reports,
        taskHistory: tasks.map((t) => ({
          title: t.title,
          history: t.history,
        })),
      },
    },
  });
});

// supervisor Dashboard
export const getSupervisorDashboard = catchAsync(async (req, res, next) => {
  const supervisorId = req.auth.userId;

  const projects = await Project.find({
    $or: [
      { universitySupervisor: supervisorId },
      { companySupervisor: supervisorId },
    ],
  }).populate("student", "email");

  const meetings = await Meeting.find({ supervisor: supervisorId })
    .sort({ date: -1 })
    .limit(5);
  const reports = await ReportHTML.find({ supervisor: supervisorId })
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    status: "success",
    role: "supervisor",
    data: {
      projectsCount: projects.length,
      projects,
      upcomingMeetings: meetings,
      recentReports: reports,
    },
  });
});