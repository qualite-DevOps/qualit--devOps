import { describe, test, expect } from "@jest/globals";
import { paramIdSchema as projectParam } from "../../validations/projectValidation.js";
import { paramIdSchema as sprintParam } from "../../validations/sprintValidation.js";
import { taskIdParamSchema } from "../../validations/taskValidation.js";
import { objectIdSchema } from "../../validations/userStoryValidation.js";

const VALID = "507f1f77bcf86cd799439011";
const messages = (schema, value) =>
  schema.safeParse(value).error?.issues.map((i) => i.message) ?? [];

describe("validateurs d'identifiant - caractérisation", () => {
  test.each([
    ["projet", projectParam, (v) => ({ id: v }), ["Invalid ID format"]],
    ["sprint", sprintParam, (v) => ({ id: v }), ["Invalid ObjectId format"]],
    ["tâche", taskIdParamSchema, (v) => ({ id_task: v }), ["Invalid ID format"]],
    ["user story", objectIdSchema, (v) => v,
      ["L'ID doit contenir 24 caractères", "L'ID doit être un ObjectId MongoDB valide"]],
  ])("%s", (_n, schema, wrap, expected) => {
    expect(messages(schema, wrap(VALID))).toEqual([]);
    expect(messages(schema, wrap("abc"))).toEqual(expected);
  });
});
