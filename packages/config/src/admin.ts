import { z } from "zod";
import {
  addProductionDatabaseTlsIssue,
  clientSecretSchema,
  databaseUrlSchema,
  httpsOrLocalUrlSchema,
  nodeEnvironmentSchema,
  redisUrlSchema,
  selectEnvironment,
  type EnvironmentSource,
} from "./env-common.js";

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

export type AdminEnvironment = z.infer<typeof adminEnvironmentSchema>;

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
