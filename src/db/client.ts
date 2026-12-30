import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export class DatabaseConfigError extends Error {
  constructor(message = "Database is not configured. Set DATABASE_URL.") {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Return a parameterised Neon SQL tagged-template client.
 * Never logs or leaks the connection string.
 */
export function getSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new DatabaseConfigError();
  }
  return neon(url);
}
