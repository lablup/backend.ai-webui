#!/usr/bin/env node

/**
 * docs-toolkit CLI
 *
 * Usage:
 *   docs-toolkit pdf [--lang all|en|ko|...] [--theme default] [--min]
 *   docs-toolkit preview [--mode sample|catalog|document] [--lang en] [--port 3456]
 *   docs-toolkit preview:html [--mode document|catalog] [--lang en] [--port 3457]
 *   docs-toolkit init
 *   docs-toolkit agents [--force]
 *   docs-toolkit accept:images --from <dir> --to <dir> [--dry-run] [--json]
 *   docs-toolkit image:size <file>...
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { loadToolkitConfig, resolveConfig } from "./config.js";
import type { ResolvedDocConfig, AgentConfig } from "./config.js";

const COMMANDS = [
  "pdf",
  "preview",
  "preview:html",
  "build:web",
  "serve:web",
  "diff:web",
  "check:addresses",
  "init",
  "agents",
  "accept:images",
  "image:size",
  "help",
] as const;
type Command = (typeof COMMANDS)[number];

function printUsage(): void {
  console.log(`
docs-toolkit — Documentation toolkit for markdown → PDF/HTML

Usage:
  docs-toolkit <command> [options]

Commands:
  pdf            Generate PDF documents
  preview        PDF preview server (live-reload)
  preview:html   HTML preview server (live-reload, no PDF)
  build:web      Generate static multi-page website
  serve:web      Website dev server (live-reload)
  diff:web       Mark a head website build against a base build (PR preview)
  check:addresses  Check that every kept page and heading address leads somewhere
  init           Initialize a new documentation project
  agents         Generate Claude AI agent files from templates
  accept:images  Store re-captured screenshots only where they visibly changed
  image:size     Print the pixel size of PNG / WebP files
  help           Show this help message

Options:
  pdf:
    --lang <all|en|ko|...>    Language(s) to generate (default: all)
    --theme <name>            Theme name (default: default)
    --chapters <list>         Comma-separated chapter names to include (default: all)
    --note <text>             Note displayed on the cover page (e.g. "Draft — internal review")
    --min                     Build the low-size variant (*.min.pdf): images become
                              downsampled JPEGs, stepping 120→110→96→80 dpi until it fits
    --min-max-mb <n>          Size cap for --min in MiB (default: 10); fails above it

  preview:
    --mode <sample|catalog|document>  Preview mode (default: sample)
    --lang <en|ko|...>                Language (default: en)
    --port <number>                   Port number (default: 3456)
    --theme <name>                    Theme name (default: default)

  preview:html:
    --mode <document|catalog>  Preview mode (default: document)
    --lang <en|ko|...>         Language (default: en)
    --port <number>            Port number (default: 3457)

  build:web:
    --lang <all|en|ko|...>    Language(s) to generate (default: all)
    --strict                  Fail on broken links, links to .md files, missing
                              images and pages with the same address (default
                              for production)
    --no-strict               Warn-only mode (legacy behavior)
    --optimize-images         Generate .webp variants for PNG > 50 KB and emit
                              <picture> wrappers in HTML (off by default;
                              requires \`sharp\` to be installed)
    --optimize-images-avif    Also generate .avif variants (slower, smaller)
    --standalone              Build only the workspace source as one offline
                              version: <out>-standalone/<label>/<lang>/, no
                              version switcher, sitemap, robots.txt, canonical
                              or og:url to og.baseUrl, GitHub links or remote
                              fonts
    --version-label <label>   Label for --standalone (MAJOR.MINOR or next;
                              default: derived from the version, prerelease
                              -> next)

  serve:web:
    --lang <en|ko|...>        Language (default: en)
    --port <number>            Port number (default: 3458)

  diff:web:
    --base <dir>              Base build root (dist/web layout, required)
    --head <dir>              Head build root — written into (required)
    --lang <all|en,ko>        Languages to diff (default: all)
    --label <text>            PR label carried into the manifest
    --src <dir>               Markdown source of the head build for file:line
                              references (default: the configured srcDir)
    --json                    Print the manifest to stdout

  check:addresses:
    --write                   Add the addresses of today's manual to
                              addresses.json in the source folder

  agents:
    --force                    Overwrite existing agent files

  accept:images:
    --from <dir>              Directory holding the new captures (required)
    --to <dir>                Docs images directory to update (required)
    --force <file>            Copy this capture even if it looks unchanged
                              (repeatable or comma-separated file names)
    --format <webp|png>       How an accepted capture is stored (default: webp,
                              lossless: foo.png -> foo.webp, same pixels)
    --tolerance <0-254>       Per-channel difference ignored as noise (default: 16);
                              broad faint changes are judged by --faint-* below
    --threshold <fraction>    Differing-pixel fraction that counts as changed
                              (default: 0.0001)
    --tile-size <px>          Tile edge for the localized-change rule (default: 32)
    --tile-min-pixels <n>     Differing pixels in one tile that count as changed
                              (default: 16)
    --faint-tolerance <0-254> Per-channel difference for the faint rule (default: 4)
    --faint-threshold <frac>  Fraction of faintly differing pixels that counts as
                              changed, e.g. a theme colour shift (default: 0.01)
    --dry-run                 Report only; copy nothing
    --json                    Print the report as JSON

Examples:
  docs-toolkit pdf --lang all
  docs-toolkit pdf --lang en
  docs-toolkit pdf --lang ko --chapters "quickstart,session_page,model_serving"
  docs-toolkit preview
  docs-toolkit preview --mode document --lang ko
  docs-toolkit preview:html --lang en
  docs-toolkit build:web --lang all
  docs-toolkit build:web --lang en
  docs-toolkit build:web --lang all --standalone
  docs-toolkit serve:web --lang en
  docs-toolkit serve:web --lang ko --port 3459
  docs-toolkit diff:web --base dist/base --head dist/web --lang en,ko
  docs-toolkit init
  docs-toolkit agents
  docs-toolkit agents --force
  docs-toolkit accept:images --from captures/en/images --to src/en/images --dry-run
  docs-toolkit image:size src/en/images/header.webp
`);
}

function getCommand(argv: string[]): Command | null {
  const cmd = argv[0];
  if (!cmd) return null;
  if (COMMANDS.includes(cmd as Command)) return cmd as Command;
  if (cmd === "--help" || cmd === "-h") return "help";
  return null;
}

function getFlagValues(argv: string[], flag: string): string[] {
  const values: string[] = [];
  argv.forEach((arg, i) => {
    if (arg !== flag) return;
    const value = argv[i + 1];
    if (!value || value.startsWith("--")) {
      console.error(`Error: ${flag} requires a value.`);
      process.exit(1);
    }
    values.push(
      ...value
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
    );
  });
  return values;
}

function getNumberFlag(argv: string[], flag: string): number | undefined {
  const raw = getFlagValue(argv, flag);
  if (raw === undefined) return undefined;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    console.error(
      `Error: ${flag} must be a non-negative number, got "${raw}".`,
    );
    process.exit(1);
  }
  return value;
}

function hasFlag(argv: string[], flag: string): boolean {
  return argv.includes(flag);
}

function getFlagValue(argv: string[], flag: string): string | undefined {
  const idx = argv.indexOf(flag);
  if (idx < 0) return undefined;
  const value = argv[idx + 1];
  if (!value || value.startsWith("--")) {
    console.error(`Error: ${flag} requires a value.`);
    process.exit(1);
  }
  return value;
}

// ── Init Command ────────────────────────────────────────────────

async function runInit(): Promise<void> {
  const projectRoot = process.cwd();
  const configFile = "docs-toolkit.config.yaml";
  const configPath = path.join(projectRoot, configFile);

  if (fs.existsSync(configPath)) {
    console.log(`  ${configFile} already exists. Skipping init.`);
    console.log(`  To reinitialize, delete the file first.`);
    return;
  }

  // Create directories
  const dirs = ["src/en", "src/en/images", "assets"];
  for (const dir of dirs) {
    const dirPath = path.join(projectRoot, dir);
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`  Created: ${dir}/`);
  }

  // Create config file
  const configContent = `# docs-toolkit configuration
# See: https://github.com/lablup/docs-toolkit

title: "My Documentation"
company: "My Company"

# Logo (SVG file relative to project root)
# logoPath: "assets/logo.svg"

# Source and output directories
srcDir: "src"
distDir: "dist"

# Version source (path to package.json, relative to project root)
versionSource: "./package.json"
# version: "1.0.0"  # Or set version explicitly

# Languages
languageLabels:
  en: "English"

# PDF settings
pdfFilenameTemplate: "{title}_{version}_{lang}.pdf"
pdfMetadata:
  author: "My Company"
  subject: "Documentation"
  creator: "docs-toolkit PDF Generator"

# Agent configuration (for 'docs-toolkit agents' command)
# agents:
#   projectTitle: "My Project"
#   docsRoot: "."
#   languages:
#     - code: en
#       label: English
#   terminologyFile: "TERMINOLOGY.md"
#   styleGuideFile: "DOCUMENTATION-STYLE-GUIDE.md"
`;

  fs.writeFileSync(configPath, configContent, "utf-8");
  console.log(`  Created: ${configFile}`);

  // Create book.config.yaml
  const bookConfigPath = path.join(projectRoot, "src", "book.config.yaml");
  if (!fs.existsSync(bookConfigPath)) {
    const bookContent = `title: "My Documentation"
description: "Documentation project"
languages:
  - en
navigation:
  en:
    - title: "Getting Started"
      path: "quickstart.md"
`;
    fs.writeFileSync(bookConfigPath, bookContent, "utf-8");
    console.log(`  Created: src/book.config.yaml`);
  }

  // Create sample quickstart.md
  const quickstartPath = path.join(projectRoot, "src", "en", "quickstart.md");
  if (!fs.existsSync(quickstartPath)) {
    const quickstartContent = `# Getting Started

Welcome to your documentation project!

## Installation

Describe how to install your product here.

## Quick Start

1. Step one
2. Step two
3. Step three

:::tip
This is a helpful tip for your users.
:::
`;
    fs.writeFileSync(quickstartPath, quickstartContent, "utf-8");
    console.log(`  Created: src/en/quickstart.md`);
  }

  console.log("");
  console.log("  Documentation project initialized!");
  console.log("");
  console.log("  Next steps:");
  console.log(
    "    1. Edit docs-toolkit.config.yaml with your project settings",
  );
  console.log("    2. Add markdown files to src/en/");
  console.log("    3. Update src/book.config.yaml with navigation");
  console.log("    4. Run: docs-toolkit pdf --lang en");
  console.log("");
}

// ── Agents Command ──────────────────────────────────────────────

async function runAgents(
  config: ResolvedDocConfig,
  force: boolean,
): Promise<void> {
  const agentConfig = config.agents;
  if (!agentConfig) {
    console.log("  No agent configuration found in docs-toolkit.config.yaml.");
    console.log('  Add an "agents" section to generate Claude agent files.');
    console.log("");
    console.log("  Example:");
    console.log("    agents:");
    console.log('      projectTitle: "My Project"');
    console.log('      docsRoot: "."');
    console.log("      languages:");
    console.log("        - code: en");
    console.log("          label: English");
    return;
  }

  // Dynamic import of Handlebars (only when needed)
  let Handlebars: typeof import("handlebars");
  try {
    const hbsModule = await import("handlebars");
    Handlebars = hbsModule.default as typeof import("handlebars");
  } catch {
    console.error(
      "  Error: handlebars package is required for agent generation.",
    );
    console.error("  Install it: pnpm add -D handlebars");
    process.exit(1);
  }

  const templatesDir = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
    "templates",
  );

  if (!fs.existsSync(templatesDir)) {
    console.error(`  Templates directory not found: ${templatesDir}`);
    process.exit(1);
  }

  // Register Handlebars helpers
  Handlebars.registerHelper("join", (arr: unknown[], sep: string) => {
    if (!Array.isArray(arr)) return "";
    return arr.join(typeof sep === "string" ? sep : ", ");
  });
  Handlebars.registerHelper("eq", (a: unknown, b: unknown) => a === b);
  Handlebars.registerHelper(
    "ifCond",
    function (
      this: unknown,
      v1: unknown,
      v2: unknown,
      options: Handlebars.HelperOptions,
    ) {
      return v1 === v2 ? options.fn(this) : options.inverse(this);
    },
  );

  const templateData = {
    ...agentConfig,
    projectRoot: config.projectRoot,
    srcDir: config.srcDir,
    distDir: config.distDir,
    title: config.title,
  };

  // Process agent templates
  const agentTemplatesDir = path.join(templatesDir, "agents");
  if (fs.existsSync(agentTemplatesDir)) {
    const outputDir = path.join(config.projectRoot, ".claude", "agents");
    fs.mkdirSync(outputDir, { recursive: true });

    const templateFiles = fs
      .readdirSync(agentTemplatesDir)
      .filter((f) => f.endsWith(".hbs"));
    for (const templateFile of templateFiles) {
      const outputName = templateFile.replace(/\.hbs$/, "");
      const outputPath = path.join(outputDir, outputName);

      if (fs.existsSync(outputPath) && !force) {
        console.log(`  Skipping (exists): .claude/agents/${outputName}`);
        continue;
      }

      const templateSrc = fs.readFileSync(
        path.join(agentTemplatesDir, templateFile),
        "utf-8",
      );
      const template = Handlebars.compile(templateSrc, { noEscape: true });
      const rendered = template(templateData);

      fs.writeFileSync(outputPath, rendered, "utf-8");
      console.log(`  Generated: .claude/agents/${outputName}`);
    }
  }

  // Process CLAUDE.md template
  const claudeTemplatePath = path.join(templatesDir, "CLAUDE.md.hbs");
  if (fs.existsSync(claudeTemplatePath)) {
    const outputPath = path.join(config.projectRoot, "CLAUDE.md");

    if (fs.existsSync(outputPath) && !force) {
      console.log(`  Skipping (exists): CLAUDE.md`);
    } else {
      const templateSrc = fs.readFileSync(claudeTemplatePath, "utf-8");
      const template = Handlebars.compile(templateSrc, { noEscape: true });
      const rendered = template(templateData);
      fs.writeFileSync(outputPath, rendered, "utf-8");
      console.log(`  Generated: CLAUDE.md`);
    }
  }

  console.log("");
  console.log("  Agent files generated. You can customize them as needed.");
  if (!force) {
    console.log("  Use --force to overwrite existing files.");
  }
}

// ── Accept Images Command ───────────────────────────────────────

async function runAcceptImages(argv: string[]): Promise<void> {
  const { acceptImages, formatGateLine, formatGateSummary, ImageGateError } =
    await import("./image-gate.js");
  const from = getFlagValue(argv, "--from");
  const to = getFlagValue(argv, "--to");
  if (!from || !to) {
    console.error("Error: accept:images requires --from <dir> and --to <dir>.");
    process.exit(1);
  }
  const json = hasFlag(argv, "--json");
  try {
    const report = await acceptImages({
      from,
      to,
      dryRun: hasFlag(argv, "--dry-run"),
      force: getFlagValues(argv, "--force"),
      format: getFlagValue(argv, "--format") as "webp" | "png" | undefined,
      tolerance: getNumberFlag(argv, "--tolerance"),
      threshold: getNumberFlag(argv, "--threshold"),
      tileSize: getNumberFlag(argv, "--tile-size"),
      tileMinPixels: getNumberFlag(argv, "--tile-min-pixels"),
      faintTolerance: getNumberFlag(argv, "--faint-tolerance"),
      faintThreshold: getNumberFlag(argv, "--faint-threshold"),
    });
    if (json) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }
    console.log(`  ${report.from} -> ${report.to}`);
    for (const r of report.files) console.log(formatGateLine(r));
    console.log(`  ${formatGateSummary(report)}`);
  } catch (err) {
    if (err instanceof ImageGateError) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
    throw err;
  }
}

// ── Image Size Command ──────────────────────────────────────────

async function runImageSize(argv: string[]): Promise<void> {
  const { readImageDimensions } = await import("./image-meta.js");
  const files = argv.slice(1).filter((a) => !a.startsWith("--"));
  if (files.length === 0) {
    console.error("Error: image:size requires at least one file.");
    process.exit(1);
  }
  let failed = false;
  for (const file of files) {
    const dims = readImageDimensions(file);
    if (dims) console.log(`${dims.width}x${dims.height}  ${file}`);
    else {
      console.error(`Error: cannot read a PNG or WebP size from ${file}`);
      failed = true;
    }
  }
  if (failed) process.exit(1);
}

// ── Main ────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const command = getCommand(argv);

  if (!command || command === "help") {
    printUsage();
    process.exit(command ? 0 : 1);
  }

  // Init doesn't need an existing config
  if (command === "init") {
    await runInit();
    return;
  }

  // accept:images compares two directories and needs no config either
  if (command === "accept:images") {
    await runAcceptImages(argv);
    return;
  }

  if (command === "image:size") {
    await runImageSize(argv);
    return;
  }

  // All other commands need a config
  const projectRoot = process.cwd();
  let config: ResolvedDocConfig;
  try {
    const toolkitConfig = loadToolkitConfig(projectRoot);
    config = resolveConfig(toolkitConfig);
  } catch (err) {
    console.error((err as Error).message);
    process.exit(1);
  }

  switch (command) {
    case "pdf": {
      const { generatePdf } = await import("./generate-pdf.js");
      const langArg = getFlagValue(argv, "--lang") ?? "all";
      const themeArg = getFlagValue(argv, "--theme") ?? "default";
      const chaptersRaw = getFlagValue(argv, "--chapters");
      const chaptersArg = chaptersRaw
        ? chaptersRaw.split(",").map((c) => c.trim())
        : undefined;
      const noteArg = getFlagValue(argv, "--note");
      const maxMb = getNumberFlag(argv, "--min-max-mb");
      await generatePdf(config, {
        lang: langArg,
        theme: themeArg,
        chapters: chaptersArg,
        note: noteArg,
        min: hasFlag(argv, "--min"),
        minMaxBytes: maxMb === undefined ? undefined : maxMb * 1024 * 1024,
      });
      break;
    }

    case "preview": {
      const { startPreviewServer } = await import("./preview-server.js");
      await startPreviewServer(config);
      break;
    }

    case "preview:html": {
      const { startHtmlPreviewServer } =
        await import("./preview-server-web.js");
      await startHtmlPreviewServer(config);
      break;
    }

    case "build:web": {
      const { generateWebsite } = await import("./website-generator.js");
      const langIdx = argv.indexOf("--lang");
      // --strict defaults ON for production builds; --no-strict opts out.
      // We keep --strict as an explicit affirmative for documentation and
      // CI scripts that prefer to be loud about which mode they ran in.
      const noStrict = hasFlag(argv, "--no-strict");
      const strict = !noStrict;
      // FR-2722: image optimization is OFF by default to keep dev /
      // preview wall-clock unchanged. CI / release builds opt in.
      const optimizeImages = hasFlag(argv, "--optimize-images");
      const optimizeImagesAvif = hasFlag(argv, "--optimize-images-avif");
      const versionLabel = getFlagValue(argv, "--version-label");
      let standalone: { label: string } | undefined;
      if (hasFlag(argv, "--standalone")) {
        const { standaloneLabelFor } = await import("./versions.js");
        const { getDocVersion } = await import("./version.js");
        standalone = {
          label:
            versionLabel ??
            standaloneLabelFor(
              getDocVersion(config.versionSource, config.version).display,
            ),
        };
      } else if (versionLabel) {
        console.error("Error: --version-label requires --standalone.");
        process.exit(1);
      }
      await generateWebsite(config, {
        lang: langIdx >= 0 ? argv[langIdx + 1] : "all",
        strict,
        optimizeImages,
        optimizeImagesAvif,
        standalone,
      });
      break;
    }

    case "serve:web": {
      const { startWebsitePreviewServer } =
        await import("./preview-server-website.js");
      await startWebsitePreviewServer(config);
      break;
    }

    case "diff:web": {
      const { generateWebDiff } = await import("./web-diff.js");
      const base = getFlagValue(argv, "--base");
      const head = getFlagValue(argv, "--head");
      const json = hasFlag(argv, "--json");
      for (const [flag, value] of [
        ["--base", base],
        ["--head", head],
      ] as const) {
        if (!value) {
          console.error(
            `Error: diff:web requires ${flag} <dir> (a dist/web build root).`,
          );
          process.exit(1);
        }
        const dir = path.resolve(config.projectRoot, value);
        if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
          console.error(`Error: ${flag} is not a directory: ${dir}`);
          process.exit(1);
        }
      }
      const manifest = await generateWebDiff(config, {
        base: base as string,
        head: head as string,
        lang: getFlagValue(argv, "--lang") ?? "all",
        label: getFlagValue(argv, "--label"),
        src: getFlagValue(argv, "--src"),
        quiet: json,
      });
      if (json) console.log(JSON.stringify(manifest, null, 2));
      break;
    }

    case "check:addresses": {
      const { checkAddresses } = await import("./check-addresses.js");
      const problems = await checkAddresses(config, {
        write: hasFlag(argv, "--write"),
      });
      if (problems.length > 0) process.exit(1);
      break;
    }

    case "agents": {
      const force = hasFlag(argv, "--force");
      await runAgents(config, force);
      break;
    }
  }
}

main().catch((err) => {
  if (err instanceof Error && err.name === "LfsPointerError") {
    console.error(`docs-toolkit error: ${err.message}`);
    process.exit(1);
  }
  console.error("docs-toolkit error:", err);
  process.exit(1);
});
