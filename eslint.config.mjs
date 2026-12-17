import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const inlineTypeImport = {
  selector: "ImportSpecifier[importKind='type']",
  message: "Use a separate import type statement.",
};

const typesInComponents = [
  "TSInterfaceDeclaration",
  "TSTypeAliasDeclaration",
  ":function > .params TSTypeLiteral",
].map((selector) => ({
  selector,
  message: "Declare component types in src/types.",
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "no-restricted-syntax": ["error", inlineTypeImport],
    },
  },
  {
    files: ["src/**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["error", inlineTypeImport, ...typesInComponents],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
