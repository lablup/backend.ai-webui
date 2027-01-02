#!/usr/bin/env node
// check-rule-paths.mjs — every rule file under .claude/rules has a non-empty
// `paths` frontmatter, so a session loads it only for the files it covers.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RULES_DIR = ".claude/rules";

// Rule files that every session loads (file -> reason).
const EXEMPT = {
  "adr.md": "read before a change to any code",
  "review-ignored-paths.md": "a review reads the diff and opens no file",
};

const hasPaths = (text) => {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---\r?$/m.exec(text);
  if (!frontmatter || frontmatter.index !== 0) return false;
  const lines = frontmatter[1].split(/\r?\n/);
  const at = lines.findIndex((line) => line.startsWith("paths:"));
  if (at < 0) return false;
  const values = [lines[at].slice("paths:".length)];
  for (const line of lines.slice(at + 1)) {
    const item = /^\s*-\s+(.*)$/.exec(line);
    if (!item) break;
    values.push(item[1]);
  }
  return values.some((value) => value.replace(/["'[\],\s]/g, "") !== "");
};

export const checkRulePaths = (rulesDir, exempt) => {
  const files = fs
    .readdirSync(rulesDir, { recursive: true })
    .map((name) => name.split(path.sep).join("/"))
    .filter((name) => name.endsWith(".md"))
    .sort();
  const problems = [];
  for (const name of files) {
    const found = hasPaths(fs.readFileSync(path.join(rulesDir, name), "utf8"));
    if (Object.hasOwn(exempt, name)) {
      if (found) {
        problems.push(`${name}: has \`paths\`, remove it from the exemptions`);
      }
    } else if (!found) {
      problems.push(`${name}: no \`paths\` in the frontmatter`);
    }
  }
  for (const name of Object.keys(exempt)) {
    if (!files.includes(name)) {
      problems.push(`${name}: exempted but there is no such file`);
    }
  }
  return { files, problems };
};

if (
  process.argv[1] &&
  fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { files, problems } = checkRulePaths(
    path.join(ROOT, RULES_DIR),
    EXEMPT,
  );
  if (problems.length) {
    for (const p of problems) console.log(`Rule paths: ${RULES_DIR}/${p}`);
    process.exit(1);
  }
  console.log(`>> ${files.length} rule files checked for \`paths\``);
}
