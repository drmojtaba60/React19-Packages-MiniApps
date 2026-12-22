import eslint from "@eslint/js";
import nx from "@nx/eslint-plugin";
import tseslint from "typescript-eslint";

const source = [
  "apps/*/src/**/*.{ts,tsx}",
  "features/*/src/**/*.{ts,tsx}",
  "libs/*/src/**/*.{ts,tsx}",
];
const featureLayer = (layer, restrictions) => ({
  files: [`features/*/src/${layer}/**/*.{ts,tsx}`],
  rules: { "no-restricted-imports": ["error", { patterns: restrictions }] },
});
const layerRule = (layers, message) => ({
  regex: `(^|/)(${layers.join("|")})(/|$)`,
  message,
});
const packageRule = (packages, message) => ({
  regex: `^(${packages.join("|")})(/|$)`,
  message,
});

export default [
  { ignores: ["**/dist/**", "**/node_modules/**", ".nx/**", "exports/**"] },
  {
    files: source,
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: { "@nx": nx, "@typescript-eslint": tseslint.plugin },
    rules: {
      ...eslint.configs.recommended.rules,
      "no-undef": "off", // TypeScript checks references and browser globals.
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
      "@nx/enforce-module-boundaries": [
        "error",
        {
          depConstraints: [
            {
              sourceTag: "type:app",
              onlyDependOnLibsWithTags: ["type:feature", "type:shared"],
            },
            {
              sourceTag: "type:feature",
              onlyDependOnLibsWithTags: ["type:shared"],
            },
            {
              sourceTag: "type:shared",
              onlyDependOnLibsWithTags: ["type:shared"],
            },
          ],
        },
      ],
    },
  },
  featureLayer("domain", [
    layerRule(
      ["application", "infrastructure", "presentation"],
      "Domain must not depend on outer layers.",
    ),
    packageRule(
      ["react", "react-dom", "zustand", "idb", "lucide-react", "@roozban"],
      "Domain must stay framework- and IO-independent.",
    ),
  ]),
  featureLayer("application", [
    layerRule(
      ["infrastructure", "presentation"],
      "Application must depend on repository ports, not adapters or UI.",
    ),
    packageRule(
      ["react", "react-dom", "idb", "lucide-react", "@roozban"],
      "Application must stay independent of React, storage and other workspace libraries.",
    ),
  ]),
  featureLayer("infrastructure", [
    layerRule(["presentation"], "Repository adapters must not depend on UI."),
    packageRule(
      ["react", "react-dom", "zustand", "lucide-react", "@roozban/planner-ui"],
      "Repository adapters must remain independent of UI and stores.",
    ),
  ]),
  featureLayer("presentation", [
    layerRule(
      ["infrastructure"],
      "Presentation gets its store from the composition root.",
    ),
    packageRule(
      ["idb", "@roozban/browser-storage"],
      "UI must not read or write IndexedDB.",
    ),
  ]),
  {
    files: [
      "apps/*/src/**/*.{ts,tsx}",
      "libs/*/src/**/*.{ts,tsx}",
      "features/*/src/**/*.{ts,tsx}",
    ],
    rules: {
      // Package exports are the only supported cross-project import paths.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ImportDeclaration[source.value=/^@roozban\\/[^/]+\\//], ExportNamedDeclaration[source.value=/^@roozban\\/[^/]+\\//], ExportAllDeclaration[source.value=/^@roozban\\/[^/]+\\//]",
          message:
            "Import from the workspace package public entry point, not an internal file.",
        },
      ],
    },
  },
];
