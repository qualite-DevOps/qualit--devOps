import mongoose from "mongoose";
import Task from "../models/Task.js";
import TaskValidation from "../models/TaskValidation.js";
import Meeting from "../models/Meeting.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import {
  getTaskProject,
  getMeetingProject,
  isProjectMember,
} from "../utils/accessControl.js";

const DECISIONS = ["VALIDATED", "INVALIDATED"];

const SUPERVISOR_RULES = {
  company_supervisor: {
    field: "companySupervisor",
    message: "You are not the company supervisor for this project",
  },
  university_supervisor: {
    field: "universitySupervisor",
    message: "You are not the university supervisor for this project",
  },
};

const parseValidationInput = ({
  taskId,
  meetingId,
  decision,
  comment,
  outOfMeeting,
}) => {
  if (!taskId || !decision) {
    throw new AppError("taskId and decision are required", 400);
  }
  if (!DECISIONS.includes(decision)) {
    throw new AppError("decision must be VALIDATED or INVALIDATED", 400);
  }

  const finalOutOfMeeting = !meetingId || Boolean(outOfMeeting);
  if (meetingId && finalOutOfMeeting) {
    throw new AppError(
      "outOfMeeting must be false when meetingId is provided",
      400
    );
  }

  return {
    taskId,
    meetingId,
    decision,
    comment,
    outOfMeeting: finalOutOfMeeting,
  };
};

const findDoneTaskWithProject = async (taskId) => {
  const task = await Task.findById(taskId).populate({
    path: "userStory",
    populate: {
      path: "sprint",
      populate: { path: "project" },
    },
  });

  if (!task) {
    throw new AppError("Task not found", 404);
  }
  if (task.status !== "Done") {
    throw new AppError("Task must be Done before validation", 400);
  }

  return task;
};

const assertProjectSupervisor = (project, { role, userId }) => {
  if (!project) {
    throw new AppError("Task is not linked to a project", 500);
  }

  const rule = SUPERVISOR_RULES[role];
  if (!rule) {
    throw new AppError(
      "Only company or university supervisors can validate tasks",
      403
    );
  }

  if (!project[rule.field] || project[rule.field].toString() !== userId) {
    throw new AppError(rule.message, 403);
  }
};

const resolveMeetingForProject = async (meetingId, taskProject) => {
  if (!meetingId) {
    return null;
  }
  if (!mongoose.isValidObjectId(meetingId)) {
    throw new AppError("Meeting not found", 404);
  }

  const meeting = await Meeting.findById(meetingId);
  if (!meeting) {
    throw new AppError("Meeting not found", 404);
  }

  const meetingProject = await getMeetingProject(meeting);
  if (!meetingProject) {
    throw new AppError("Meeting is not linked to a project", 400);
  }
  if (meetingProject._id.toString() !== taskProject._id.toString()) {
    throw new AppError(
      "Meeting and task must belong to the same project",
      400
    );
  }

  return meeting;
};

export const createTaskValidation = catchAsync(async (req, res) => {
  const input = parseValidationInput(req.body);
  const task = await findDoneTaskWithProject(input.taskId);
  const project = task.userStory.sprint.project;

  assertProjectSupervisor(project, req.auth);
  const meeting = await resolveMeetingForProject(input.meetingId, project);

  const validation = await TaskValidation.create({
    task: task._id,
    validator: req.auth.userId,
    meeting: meeting ? meeting._id : null,
    decision: input.decision,
    comment: input.comment || "",
    validationDate: new Date(),
    outOfMeeting: input.outOfMeeting,
  });

  res.status(201).json({
    status: "success",
    data: validation,
  });
});

export const getTaskValidations = catchAsync(async (req, res, next) => {
  const { taskId } = req.params;

  if (!mongoose.isValidObjectId(taskId)) {
    return next(new AppError("Task not found", 404));
  }

  const task = await Task.findById(taskId).populate({
    path: "userStory",
    populate: {
      path: "sprint",
      populate: { path: "project" },
    },
  });

  if (!task) {
    return next(new AppError("Task not found", 404));
  }

  // Only a supervisor of the task's project may read its validations
  const project = getTaskProject(task);
  if (!project || !isProjectMember(project, req.auth.userId, req.auth.role)) {
    return next(
      new AppError(
        "You are not allowed to access the validations of this task",
        403
      )
    );
  }

  const validations = await TaskValidation.find({ task: taskId })
    .populate("validator", "email role")
    .populate("meeting", "scheduledAt agenda status");

  res.status(200).json({
    status: "success",
    results: validations.length,
    data: validations,
  });
});

export const validateMeeting = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { validationComment } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError("Meeting not found", 404));
  }

  const meeting = await Meeting.findById(id);

  if (!meeting) {
    return next(new AppError("Meeting not found", 404));
  }

  // The Meeting schema has no `project` field (SEC-07): the project is derived
  // from the linked userStory, or from the userStory of the linked task.
  const project = await getMeetingProject(meeting);
  if (!project) {
    return next(new AppError("Meeting is not linked to a project", 400));
  }

  if (!project.universitySupervisor) {
    return next(
      new AppError("This project has no university supervisor assigned", 400)
    );
  }

  if (project.universitySupervisor.toString() !== req.auth.userId) {
    return next(
      new AppError("You are not allowed to validate this meeting", 403)
    );
  }

  meeting.validatedBy = req.auth.userId;
  meeting.isValidated = true;
  if (validationComment !== undefined) {
    meeting.validationComment = validationComment;
  }

  await meeting.save();

  res.status(200).json({
    status: "success",
    data: meeting,
  });
});