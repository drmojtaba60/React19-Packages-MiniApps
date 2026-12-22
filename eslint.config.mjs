import eslint from "@eslint/js";
import nx from "@nx/eslint-plugin";
import tseslint from "typescript-eslint";

const source = ["apps/*/src/**/*.{ts,tsx}", "libs/**/src/**/*.{ts,tsx}"];
const area = (scope, forbiddenAreas, forbiddenPackages = []) => ({
  files: [`libs/features/*/src/${scope}/**/*.{ts,tsx}`],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          ...(forbiddenAreas.length
            ? [
                {
                  regex: `(^|/)(${forbiddenAreas.join("|")})(/|$)`,
                  message: `Keep ${scope} independent of ${forbiddenAreas.join(", ")}.`,
                },
              ]
            : []),
          ...(forbiddenPackages.length
            ? [
                {
                  regex: `^(${forbiddenPackages.join("|")})(/|$)`,
                  message: `This dependency does not belong in ${scope}.`,
                },
              ]
            : []),
          {
            regex: "^(\\.\\./)+(index(\\.[cm]?[jt]sx?)?)?$",
            message:
              "Import from the owning sibling module, not from this feature's public entry point.",
          },
        ],
      },
    ],
    ...(scope !== "api"
      ? {
          "no-restricted-globals": [
            "error",
            {
              name: "indexedDB",
              message: "Use the feature API to access browser persistence.",
            },
          ],
        }
      : {}),
  },
});
const browserDb = ["idb", "@roozban/browser-storage"];
const react = ["react", "react-dom", "lucide-react", "@roozban/planner-ui"];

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
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ImportDeclaration[source.value=/^@roozban\\/[^/]+\\//], ExportNamedDeclaration[source.value=/^@roozban\\/[^/]+\\//], ExportAllDeclaration[source.value=/^@roozban\\/[^/]+\\//], ImportExpression[source.value=/^@roozban\\/[^/]+\\//]",
          message: "Use the public entry point of another workspace package.",
        },
      ],
    },
  },
  area(
    "api",
    ["services", "stores", "hooks", "router", "guards", "ui"],
    [...react, "zustand"],
  ),
  area(
    "services",
    ["stores", "hooks", "router", "guards", "ui"],
    [...react, ...browserDb, "zustand"],
  ),
  area(
    "mappers",
    ["services", "api", "stores", "hooks", "router", "guards", "ui"],
    [...react, ...browserDb, "zustand"],
  ),
  area(
    "schemas",
    ["mappers", "services", "api", "stores", "hooks", "router", "guards", "ui"],
    [...react, ...browserDb, "zustand"],
  ),
  area(
    "stores",
    ["api", "mappers", "hooks", "router", "guards", "ui"],
    [...react, ...browserDb],
  ),
  area("hooks", ["api", "mappers", "router", "ui"], browserDb),
  area("router", ["api", "mappers"], browserDb),
  area(
    "guards",
    ["api", "mappers", "services", "hooks", "stores", "router", "ui"],
    [...react, ...browserDb],
  ),
  area("ui/containers", ["api", "mappers", "router", "guards"], browserDb),
  area(
    "ui/views",
    [
      "api",
      "mappers",
      "services",
      "stores",
      "hooks",
      "router",
      "guards",
      "containers",
    ],
    browserDb,
  ),
  area(
    "ui/components",
    [
      "api",
      "mappers",
      "services",
      "stores",
      "router",
      "guards",
      "containers",
      "views",
    ],
    browserDb,
  ),
  area(
    "types",
    ["api", "mappers", "services", "stores", "hooks", "router", "guards", "ui"],
    [...react, ...browserDb],
  ),
  area(
    "constants",
    ["api", "mappers", "services", "stores", "hooks", "router", "guards", "ui"],
    [...react, ...browserDb],
  ),
];
