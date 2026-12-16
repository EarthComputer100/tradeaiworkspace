import { timingSafeEqual } from "node:crypto";

export function matchesSecret(expected: unknown, received: unknown) {
  if (typeof expected !== "string" || !expected.trim() || expected === "tws_live_secret" ||
      typeof received !== "string") return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
}
