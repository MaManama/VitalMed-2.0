import { scryptSync, timingSafeEqual } from "node:crypto";

export function hashPassword(password: string) {
  const salt = "clara-salud-demo-salt";
  return scryptSync(password, salt, 64).toString("hex");
}

export function verifyPassword(password: string, hash: string) {
  const passwordBuffer = Buffer.from(hashPassword(password), "hex");
  const hashBuffer = Buffer.from(hash, "hex");
  return timingSafeEqual(passwordBuffer, hashBuffer);
}
