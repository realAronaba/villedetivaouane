import { z } from "zod";

export type EnvironmentSource = Readonly<Record<string, string | undefined>>;

export const nodeEnvironmentSchema = z.enum(["development", "test", "production"]).default("development");

export const databaseUrlSchema = z
  .string()
  .url()
  .refine((value) => value.startsWith("postgres://") || value.startsWith("postgresql://"), {
    message: "Expected a PostgreSQL connection URL",
  });

export const httpsOrLocalUrlSchema = z.string().url().refine((value) => {
  const url = new URL(value);
  const isSecure = url.protocol === "https:";
  const isLoopback =
    url.protocol === "http:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]");

  return (
    (isSecure || isLoopback) &&
    url.username === "" &&
    url.password === "" &&
    url.search === "" &&
    url.hash === ""
  );
}, "Expected an HTTPS URL or a local HTTP URL");

export const httpsOrLocalOriginSchema = httpsOrLocalUrlSchema.refine((value) => new URL(value).origin === value, {
  message: "Expected an origin without a path, query or fragment",
});

export const redisUrlSchema = z.string().url().refine((value) => {
  const url = new URL(value);
  const secure = url.protocol === "rediss:";
  const local =
    url.protocol === "redis:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]");

  return secure || local;
}, "Redis must use TLS except for a local development instance");

export const clientSecretSchema = z.string().min(32, "Secret must contain at least 32 characters");

export function selectEnvironment(source: EnvironmentSource, keys: readonly string[]): Record<string, string | undefined> {
  const allowedKeys = new Set(keys);
  return Object.fromEntries(Object.entries(source).filter(([key]) => allowedKeys.has(key)));
}

export function addProductionDatabaseTlsIssue(
  value: { NODE_ENV: "development" | "test" | "production" },
  databaseUrl: string,
  path: string,
  context: z.RefinementCtx,
): void {
  if (value.NODE_ENV !== "production") {
    return;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(databaseUrl);
  } catch {
    return;
  }

  if (parsedUrl.searchParams.get("sslmode") !== "verify-full") {
    context.addIssue({
      code: "custom",
      path: [path],
      message: "Production database connections must use sslmode=verify-full",
    });
  }
}
