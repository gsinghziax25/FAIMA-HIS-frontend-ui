import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals"),

  // Common rules for JavaScript, JSX, TypeScript and TSX
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    rules: {
      "react/jsx-no-undef": "error",
      "no-unused-vars": [
        "warn",
        {
          vars: "all",
          args: "after-used",
          ignoreRestSiblings: true,
        },
      ],
    },
  },

  // Enable undefined-variable checking for JavaScript files
  {
    files: ["**/*.{js,jsx}"],
    rules: {
      "no-undef": "error",
    },
  },

  // TypeScript handles type and identifier checking
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "no-undef": "off",
    },
  },

  // Ignore generated files and dependencies
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
];

export default eslintConfig;

