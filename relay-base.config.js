// relay.config.js
module.exports = {
  // ...
  // Configuration options accepted by the `relay-compiler` command-line tool and `babel-plugin-relay`.
  language: "typescript", // "javascript" | "typescript" | "flow"
  schema: "data/schema.graphql",
  // noFutureProofEnums: true,
  featureFlags: {
    // enable_relay_resolver_transform: true,
  },
  customScalarTypes: {
    // Be careful, the value of this setting is a typescript type. It is not a `String`.
    // https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html#number-string-boolean-symbol-and-object
    // ADR 0055 lists the mapping.
    UUID: "string",
    DateTime: "string",
    Date: "string",
    Decimal: "string",
    BigInt: "number",
    JSON: "unknown",
  },
};
