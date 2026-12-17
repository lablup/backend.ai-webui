export default {
  schema: [
    // A copy of `api/schema.graphql` of the backend.ai `v2` branch.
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
