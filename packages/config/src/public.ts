import { z } from "zod";
import {
  addProductionDatabaseTlsIssue,
  databaseUrlSchema,
  httpsOrLocalOriginSchema,
  nodeEnvironmentSchema,
  selectEnvironment,
  type EnvironmentSource,
} from "./env-common.js";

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

export type PublicEnvironment = z.infer<typeof publicEnvironmentSchema>;

export function parsePublicEnvironment(source: EnvironmentSource): PublicEnvironment {
  return publicEnvironmentSchema.parse(
    selectEnvironment(source, ["NODE_ENV", "PUBLIC_CONTENT_DATABASE_URL", "PUBLIC_MEDIA_ORIGIN"]),
  );
}
