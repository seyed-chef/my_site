import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Persian copy is full of «…» quotes and typographic marks that must
      // stay readable in JSX text, so unescaped entities are allowed.
      "react/no-unescaped-entities": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".preview/**",
    "data/**",
    "node_modules/**",
  ]),
]);

export default eslintConfig;
