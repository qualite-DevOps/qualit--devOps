import { z } from "zod";

export const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export const objectId = (message = "Invalid ID format") =>
  z.string().regex(OBJECT_ID_REGEX, message);
