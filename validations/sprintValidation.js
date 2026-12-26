import { z } from "zod";
import { objectId } from "./common.js";

//  create Sprint Schema validation
export const createSprintSchema = z
  .object({
    title: z
      .string({
        required_error: "Sprint title is required.",
      })
      .min(3, "Sprint title must be at least 3 characters long.")
      .trim(),

    description: z.string().optional().default(""),

    startDate: z.coerce.date({
      errorMap: () => ({ message: "Start date must be a valid ISO date!" }),
    }),

    endDate: z.coerce.date({
      errorMap: () => ({ message: "End date must be a valid ISO date!" }),
    }),

    status: z
      .enum(["planned", "in progress", "completed", "cancelled"])
      .optional()
      .default("planned"),

    userStories: z.array(objectId("Invalid ObjectId format")).optional().default([]),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return end > start;
    },
    {
      message: "End date must be after start date.",
      path: ["endDate"],
    }
  );

// update Sprint Schema validation
export const updateSprintSchema = z
  .object({
    title: z
      .string()
      .min(3, "Sprint title must be at least 3 characters long.")
      .trim()
      .optional(),

    description: z.string().optional(),

    startDate: z.coerce
      .date({
        errorMap: () => ({ message: "Start date must be a valid ISO date!" }),
      })
      .optional(),

    endDate: z.coerce
      .date({
        errorMap: () => ({ message: "End date must be a valid ISO date!" }),
      })
      .optional(),

    status: z
      .enum(["planned", "in progress", "completed", "cancelled"])
      .optional(),

    userStories: z.array(objectId("Invalid ObjectId format")).optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        return end > start;
      }
      return true;
    },
    {
      message: "End date must be after start date!!",
      path: ["endDate"],
    }
  );

// Param ID Schema (for route params)
export const paramIdSchema = z.object({
  id: objectId("Invalid ObjectId format"),
});

// Project ID Schema (for getting sprints by project)
export const projectIdParamSchema = z.object({
  projectId: objectId("Invalid ObjectId format"),
});
// Params schema for sprint routes
export const sprintParamsSchema = z.object({
  // id: objectId("Invalid ObjectId format"), // project ID
  id_sprint: objectId("Invalid ObjectId format"), // sprint ID
});
