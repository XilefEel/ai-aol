import type { Factory } from "../types";
import { FACTORIES } from "./factories";

/**
 * DEMO ONLY. Real Ouro would use verified business accounts and server-side authentication.
 * Each demo factory has one dummy account; all share the same password.
 */
export const DEMO_PASSWORD = "demo1234";

const DOMAIN: Record<string, string> = {
  f01: "kayumandiri",
  f02: "papanprima",
  f03: "sinarplastik",
  f04: "daurresin",
  f05: "bajakarya",
  f06: "logamjaya",
  f07: "tekstilcitra",
  f08: "seratlestari",
  f09: "kemasrapi",
  f10: "kertashijau",
  f11: "gurihsnack",
  f12: "energihijau",
};

// The .test domain can never belong to a real company.
export const accountEmail = (factoryId: string) =>
  `ops@${DOMAIN[factoryId] ?? factoryId}.test`;

/** The factory whose demo account matches, or null. Email ignores case and surrounding spaces. */
export function findAccount(email: string, password: string): Factory | null {
  if (password !== DEMO_PASSWORD) return null;
  const e = email.trim().toLowerCase();
  return FACTORIES.find((f) => accountEmail(f.id) === e) ?? null;
}
