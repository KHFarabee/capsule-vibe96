import { z } from "zod";

const jwtSecretSchema = z
  .string()
  .min(32, "JWT_SECRET must be at least 32 characters long.");

/**
 * Loads and validates the JWT signing secret strictly from the environment.
 * Never falls back to a hardcoded literal secret.
 */
export function getJwtSecretBytes(): Uint8Array {
  const raw = process.env.JWT_SECRET?.trim();
  const parsed = jwtSecretSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      "Missing or weak JWT_SECRET environment variable (minimum 32 characters required)."
    );
  }
  return new TextEncoder().encode(parsed.data);
}

export function isDemoLoginEnabled(): boolean {
  return process.env.ALLOW_DEMO_LOGIN === "true";
}

export function getAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"
  ).replace(/\/$/, "");
}
