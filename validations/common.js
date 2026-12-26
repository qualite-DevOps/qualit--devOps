import { z } from "zod";

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

// Seule définition de la règle d'identifiant (MOD-4).
export const objectId = (message = "Invalid ID format", lengthMessage) => {
  const base = lengthMessage ? z.string().length(24, lengthMessage) : z.string();
  return base.regex(OBJECT_ID_REGEX, message);
};
