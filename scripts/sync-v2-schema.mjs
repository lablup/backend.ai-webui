#!/usr/bin/env node
/**
 * Writes `data/schema.graphql` from the backend.ai v2 `api/schema.graphql`
 * with every `extend type` block merged into its base type (ADR 0055).
 * relay-compiler reads a field declared in `extend type` as a client
 * extension and leaves it out of the operation text sent to the server.
 *
 * Usage: node scripts/sync-v2-schema.mjs <backend.ai>/api/schema.graphql
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = join(ROOT, "data/schema.graphql");

const source = process.argv[2];
if (!source) {
  console.error(
    "usage: node scripts/sync-v2-schema.mjs <backend.ai>/api/schema.graphql",
  );
  process.exit(2);
}

// `graphql` is a dependency of the react workspace, not of the root.
const require = createRequire(join(ROOT, "react/package.json"));
const { buildSchema, printSchema } = require("graphql");

const schema = buildSchema(readFileSync(source, "utf8"));
writeFileSync(OUTPUT, `${printSchema(schema)}\n`);
console.log(`wrote ${OUTPUT}`);
