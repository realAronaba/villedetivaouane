import js from "@eslint/js";
import boundaries from "eslint-plugin-boundaries";
import security from "eslint-plugin-security";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/.next/**",
      "**/node_modules/**",
      "**/coverage/**",
      "**/.turbo/**",
      "**/.corepack/**",
      "**/.tools/**",
      "**/.pnpm-store/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  security.configs.recommended,
  {
    files: ["**/*.{js,mjs,cjs,ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "boundaries/include": ["apps/**", "packages/**"],
      "boundaries/elements": [
        { type: "app", pattern: "apps/*/**", partialMatch: false },
        { type: "domain", pattern: "packages/domains/*/**", partialMatch: false },
        {
          type: "core",
          pattern: [
            "packages/db/**",
            "packages/auth/**",
            "packages/security/**",
            "packages/validation/**",
            "packages/audit/**",
            "packages/storage/**",
            "packages/integrations/**",
            "packages/config/**",
            "packages/ui/**",
          ],
          partialMatch: false,
        },
      ],
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "app" } },
              allow: { to: { element: { type: ["domain", "core"] } } },
            },
            {
              from: { element: { type: "domain" } },
              allow: { to: { element: { type: "core" } } },
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/public/**/*.{js,mjs,cjs,ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@app/config",
              message: "Import only @app/config/public in the public application.",
            },
            {
              name: "@app/config/citizen",
              message: "The public application must not import citizen environment configuration.",
            },
            {
              name: "@app/config/admin",
              message: "The public application must not import admin environment configuration.",
            },
          ],
        },
      ],
    },
  },
);
