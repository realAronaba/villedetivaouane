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

export type CitizenEnvironment = z.infer<typeof citizenEnvironmentSchema>;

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
