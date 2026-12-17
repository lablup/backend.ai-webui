export default {
  schema: [
    // Written by `scripts/sync-v2-schema.mjs` from backend.ai `v2` `api/schema.graphql`.
    "./data/schema.graphql",
  ],
  documents: [
    "./react/src/**/*.{graphql,ts,tsx}",
    "./packages/backend.ai-ui/src/**/*.{graphql,ts,tsx}",
  ],
  extensions: {
    languageService: {
      cacheSchemaFileForLookup: true,
    },
  },
};
