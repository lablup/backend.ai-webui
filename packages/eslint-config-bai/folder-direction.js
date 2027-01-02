import devflow from "eslint-plugin-devflow";

// A file imports only its own layer and the layers below it (ADR 0073).
const DOC = "ADR 0073 (docs/adr/0073-folder-dependency-direction.md)";

export const folderDirection = (options) => ({
  files: ["src/**/*.{ts,tsx}"],
  plugins: { devflow },
  rules: { "devflow/folder-direction": ["error", { doc: DOC, ...options }] },
});
