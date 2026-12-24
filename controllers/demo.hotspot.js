import crypto from "crypto";

export function demoWeakHash(input) {
  return crypto.createHash("md5").update(input).digest("hex");
}

export function demoHardcodedSecret() {
  const apiKey = "AKIAIOSFODNN7EXAMPLE";
  return apiKey;
}
