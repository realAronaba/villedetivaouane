import { z } from "zod";

export type EnvironmentSource = Readonly<Record<string, string | undefined>>;

const nodeEnvironmentSchema = z.enum(["development", "test", "production"]).default("development");

const databaseUrlSchema = z
  .string()
  .url()
  .refine((value) => value.startsWith("postgres://") || value.startsWith("postgresql://"), {
    message: "Expected a PostgreSQL connection URL",
  });

const httpsOrLocalUrlSchema = z.string().url().refine((value) => {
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

const httpsOrLocalOriginSchema = httpsOrLocalUrlSchema.refine((value) => new URL(value).origin === value, {
  message: "Expected an origin without a path, query or fragment",
});

const redisUrlSchema = z.string().url().refine((value) => {
  const url = new URL(value);
  const secure = url.protocol === "rediss:";
  const local =
    url.protocol === "redis:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]");

  return secure || local;
}, "Redis must use TLS except for a local development instance");

const clientSecretSchema = z.string().min(32, "Secret must contain at least 32 characters");

function selectEnvironment(source: EnvironmentSource, keys: readonly string[]): Record<string, string | undefined> {
  const allowedKeys = new Set(keys);
  return Object.fromEntries(Object.entries(source).filter(([key]) => allowedKeys.has(key)));
}

function addProductionDatabaseTlsIssue(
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

export const publicEnvironmentSchema = z
  .object({
    NODE_ENV: nodeEnvironmentSchema,
    PUBLIC_CONTENT_DATABASE_URL: databaseUrlSchema,
    PUBLIC_MEDIA_ORIGIN: httpsOrLocalOriginSchema,
  })
  .strict()
  .superRefine((environment, context) => {
    addProductionDatabaseTlsIssue(
      environment,
      environment.PUBLIC_CONTENT_DATABASE_URL,
      "PUBLIC_CONTENT_DATABASE_URL",
      context,
    );
  });

export const citizenEnvironmentSchema = z
  .object({
    NODE_ENV: nodeEnvironmentSchema,
    CITIZEN_DATABASE_URL: databaseUrlSchema,
    CITIZEN_OIDC_ISSUER_URL: httpsOrLocalUrlSchema,
    CITIZEN_OIDC_CLIENT_ID: z.string().min(1),
    CITIZEN_OIDC_CLIENT_SECRET: clientSecretSchema,
    CITIZEN_REDIS_URL: redisUrlSchema,
    CITIZEN_SESSION_SECRET: clientSecretSchema,
  })
  .strict()
  .superRefine((environment, context) => {
    addProductionDatabaseTlsIssue(environment, environment.CITIZEN_DATABASE_URL, "CITIZEN_DATABASE_URL", context);
  });

export const adminEnvironmentSchema = z
  .object({
    NODE_ENV: nodeEnvironmentSchema,
    ADMIN_DATABASE_URL: databaseUrlSchema,
    STAFF_OIDC_ISSUER_URL: httpsOrLocalUrlSchema,
    STAFF_OIDC_CLIENT_ID: z.string().min(1),
    STAFF_OIDC_CLIENT_SECRET: clientSecretSchema,
    ADMIN_REDIS_URL: redisUrlSchema,
    ADMIN_SESSION_SECRET: clientSecretSchema,
  })
  .strict()
  .superRefine((environment, context) => {
    addProductionDatabaseTlsIssue(environment, environment.ADMIN_DATABASE_URL, "ADMIN_DATABASE_URL", context);
  });

export type PublicEnvironment = z.infer<typeof publicEnvironmentSchema>;
export type CitizenEnvironment = z.infer<typeof citizenEnvironmentSchema>;
export type AdminEnvironment = z.infer<typeof adminEnvironmentSchema>;

export function parsePublicEnvironment(source: EnvironmentSource): PublicEnvironment {
  return publicEnvironmentSchema.parse(
    selectEnvironment(source, ["NODE_ENV", "PUBLIC_CONTENT_DATABASE_URL", "PUBLIC_MEDIA_ORIGIN"]),
  );
}

export function parseCitizenEnvironment(source: EnvironmentSource): CitizenEnvironment {
  return citizenEnvironmentSchema.parse(
    selectEnvironment(source, [
      "NODE_ENV",
      "CITIZEN_DATABASE_URL",
      "CITIZEN_OIDC_ISSUER_URL",
      "CITIZEN_OIDC_CLIENT_ID",
      "CITIZEN_OIDC_CLIENT_SECRET",
      "CITIZEN_REDIS_URL",
      "CITIZEN_SESSION_SECRET",
    ]),
  );
}

export function parseAdminEnvironment(source: EnvironmentSource): AdminEnvironment {
  return adminEnvironmentSchema.parse(
    selectEnvironment(source, [
      "NODE_ENV",
      "ADMIN_DATABASE_URL",
      "STAFF_OIDC_ISSUER_URL",
      "STAFF_OIDC_CLIENT_ID",
      "STAFF_OIDC_CLIENT_SECRET",
      "ADMIN_REDIS_URL",
      "ADMIN_SESSION_SECRET",
    ]),
  );
}
