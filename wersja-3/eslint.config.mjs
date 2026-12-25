import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [{ ignores: [".next/**", "node_modules/**"] }, ...nextCoreWebVitals, ...nextTypescript,
  {
    rules: {
      /* Podkreślenie na początku nazwy = celowo odrzucone. */
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
];

export default config;
