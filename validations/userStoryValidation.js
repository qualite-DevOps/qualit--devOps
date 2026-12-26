import { z } from "zod";
import { objectId } from "./common.js";

export const objectIdSchema = objectId(
  "L'ID doit être un ObjectId MongoDB valide",
  "L'ID doit contenir 24 caractères"
);

export const createUserStorySchema = z.object({
  nom: z.string({
    required_error: "Le nom est obligatoire",
  }),
  description: z.string({
    required_error: "La description est obligatoire",
  }),
  priorite: z
    .number({
      required_error: "La priorité est obligatoire",
    })
    .int()
    .min(1, "La priorité doit être >= 1")
    .max(5, "La priorité doit être <= 5"),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
});

export const updateUserStorySchema = z.object({
  nom: z.string().optional(),
  description: z.string().optional(),
  priorite: z.number().int().min(1).max(5).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
});
export const userStoryParamsSchema = z.object({
  id: objectIdSchema, // pour le projet
  id_sprint: objectIdSchema, // pour le sprint
  id_userstory: objectIdSchema, // pour la user story
});
