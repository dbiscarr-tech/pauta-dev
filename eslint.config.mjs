import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ["*.mjs"],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    // RQ-008: using an API marked @deprecated fails the lint.
    rules: {
      "@typescript-eslint/no-deprecated": "error",
    },
  },
  {
    // node:test's test() returns a promise that the runner tracks itself; awaiting it at top level is not
    // the idiom, so this rule would flag every test.
    files: ["**/*.test.ts"],
    rules: {
      "@typescript-eslint/no-floating-promises": "off",
    },
  },
  {
    // Templates copied into other projects: plain JavaScript outside tsconfig, so type-aware rules cannot
    // run on them. Only the type-checked rules are turned off; the non-typed recommended rules still apply.
    files: ["skills/**/*.mjs", "agentes/**/*.mjs"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { parserOptions: { projectService: false } },
    // disableTypeChecked also drops these base-rule equivalents; keep the ones that need no types.
    rules: {
      "no-implied-eval": "error",
      "no-throw-literal": "error",
      "prefer-promise-reject-errors": "error",
      "require-await": "error",
    },
  },
  globalIgnores(["dist/**", "node_modules/**"]),
]);
