import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

/**
 * Shared base rules for every workspace in this monorepo. Framework-
 * specific config (Next.js's eslint-config-next, React rules, etc.)
 * lives in the consuming app's own eslint.config.mjs, since only
 * apps/web actually has those dependencies installed — putting them
 * here would make this package depend on Next.js for no reason.
 */
export const baseConfig = tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  prettier,
);
