import { posix, sep } from "node:path";
import { baiPlugin } from "./plugin.js";

// A file imports only its own layer and the layers below it (ADR 0073).
const DOC = "ADR 0073 (docs/adr/0073-folder-dependency-direction.md)";
const SCRIPT_EXTENSION = /(\.d)?\.([cm]?[jt]s|[jt]sx)$/;
// Extensions of targets that are not TypeScript modules.
const ASSET_EXTENSION = /\.(css|scss|json|svg|png|jpe?g|gif|webp|md|mdx)$/;

const toPosix = (path) => path.split(sep).join("/");
const stripExtension = (path) => path.replace(SCRIPT_EXTENSION, "");
const stringList = { type: "array", items: { type: "string" } };

export const folderDirectionRule = {
  meta: {
    type: "problem",
    schema: [
      {
        type: "object",
        properties: {
          // Absolute path of the `src` folder the layer table describes.
          root: { type: "string" },
          // Highest layer first; a path is a file or a folder under `root`.
          layers: {
            type: "array",
            items: {
              type: "object",
              properties: { name: { type: "string" }, paths: stringList },
              required: ["name", "paths"],
              additionalProperties: false,
            },
          },
          // Import prefix -> path under `root` it stands for.
          aliases: { type: "object", additionalProperties: { type: "string" } },
          // Regular expressions on the path under `root`.
          exclude: stringList,
          pageEntry: {
            type: "object",
            properties: { pattern: { type: "string" }, layers: stringList },
            required: ["pattern", "layers"],
            additionalProperties: false,
          },
          folderOrder: {
            type: "object",
            // `scope` matches the folder that holds `folders`, highest first.
            properties: { scope: { type: "string" }, folders: stringList },
            required: ["scope", "folders"],
            additionalProperties: false,
          },
          // A file no other file under `root` imports.
          packageEntry: { type: "string" },
        },
        required: ["root", "layers"],
        additionalProperties: false,
      },
    ],
    messages: {
      upward: `'{{from}}' ({{fromLayer}}) imports '{{to}}' of the higher layer {{toLayer}}. Move what it needs to {{fromLayer}} or a layer below (${DOC}).`,
      folderOrder: `'{{from}}' imports '{{to}}' against the order {{order}} of a page folder. Move what it needs to '{{fromFolder}}' or a folder after it (${DOC}).`,
      packageEntry: `A file inside this package does not import the package entry. Import the file that defines the name (${DOC}).`,
      unknownPath: `'{{path}}' is in no layer. Add it to the layer table of ${DOC} and to this package's eslint.config.js.`,
    },
  },
  create(context) {
    const {
      root,
      layers,
      aliases = {},
      exclude = [],
      pageEntry,
      folderOrder,
      packageEntry,
    } = context.options[0];
    const srcRoot = toPosix(root).replace(/\/$/, "");
    const filename = toPosix(context.filename);
    if (!filename.startsWith(`${srcRoot}/`)) return {};

    const excluded = exclude.map((pattern) => new RegExp(pattern));
    const isExcluded = (path) => excluded.some((regex) => regex.test(path));
    const from = filename.slice(srcRoot.length + 1);
    if (isExcluded(from)) return {};

    // The longest listed path wins, so a single file can leave its folder's layer.
    const table = layers
      .flatMap((layer, rank) =>
        layer.paths.map((entry) => {
          const listed = entry.replace(/\/$/, "");
          return {
            listed,
            isFile: SCRIPT_EXTENSION.test(listed),
            path: stripExtension(listed),
            rank,
            name: layer.name,
          };
        }),
      )
      .sort((a, b) => b.path.length - a.path.length);
    // Relay writes `./__generated__` next to the importer in some specifiers.
    const fromGenerated = (path) => {
      const generated = path.indexOf("__generated__/");
      return generated < 0 ? path : path.slice(generated);
    };
    // A linted file has its extension: a file entry matches only that name.
    const layerOfFile = (path) => {
      const subject = fromGenerated(path);
      return table.find((entry) =>
        entry.isFile
          ? subject === entry.listed
          : subject.startsWith(`${entry.path}/`),
      );
    };
    // An import target may omit the extension.
    const layerOfTarget = (path) => {
      const subject = stripExtension(fromGenerated(path));
      return table.find(
        (entry) =>
          subject === entry.path || subject.startsWith(`${entry.path}/`),
      );
    };

    const prefixes = Object.keys(aliases).sort((a, b) => b.length - a.length);
    // The path under `root` a specifier names, or null outside it.
    const resolve = (specifier) => {
      const spec = specifier.replace(/\?.*$/, "");
      let target;
      if (spec === "." || spec === ".." || /^\.\.?\//.test(spec)) {
        target = posix.join(posix.dirname(filename), spec);
      } else {
        const prefix = prefixes.find(
          (key) => spec === key || spec.startsWith(`${key}/`),
        );
        if (prefix === undefined) return null;
        target = posix.join(
          srcRoot,
          aliases[prefix],
          spec.slice(prefix.length),
        );
      }
      target = target.replace(/\/$/, "");
      if (target === srcRoot) return "index";
      return target.startsWith(`${srcRoot}/`)
        ? target.slice(srcRoot.length + 1)
        : null;
    };

    const scope = folderOrder && new RegExp(folderOrder.scope);
    const folderOf = (path) => {
      const match = scope?.exec(path);
      if (!match) return null;
      const folder = path.slice(match[0].length).split("/")[0];
      const rank = folderOrder.folders.indexOf(folder);
      return rank < 0 ? null : { scope: match[0], folder, rank };
    };

    const fromLayer = layerOfFile(from);
    const entry = packageEntry && stripExtension(packageEntry);

    const check = (node, specifier) => {
      const to = resolve(specifier);
      if (to === null || ASSET_EXTENSION.test(to) || isExcluded(to)) return;
      const bare = stripExtension(to);
      if (entry && bare === entry) {
        if (stripExtension(from) !== entry) {
          context.report({ node, messageId: "packageEntry" });
        }
        return;
      }
      const toLayer = layerOfTarget(to);
      if (!toLayer) {
        context.report({ node, messageId: "unknownPath", data: { path: to } });
        return;
      }
      if (!fromLayer) return;

      if (toLayer.rank < fromLayer.rank) {
        const isPageEntry =
          pageEntry?.layers.includes(fromLayer.name) &&
          new RegExp(pageEntry.pattern).test(bare);
        if (!isPageEntry) {
          context.report({
            node,
            messageId: "upward",
            data: {
              from,
              fromLayer: fromLayer.name,
              to,
              toLayer: toLayer.name,
            },
          });
        }
        return;
      }

      const source = folderOf(from);
      const target = folderOf(to);
      if (
        source &&
        target?.scope === source.scope &&
        target.rank < source.rank
      ) {
        context.report({
          node,
          messageId: "folderOrder",
          data: {
            from,
            to,
            fromFolder: source.folder,
            order: folderOrder.folders.join(" > "),
          },
        });
      }
    };

    const literal = (node) => {
      if (typeof node?.value === "string") return node.value;
      if (node?.type === "TemplateLiteral" && node.expressions.length === 0) {
        return node.quasis[0].value.cooked;
      }
      return null;
    };
    const checkSource = (node) => {
      const specifier = literal(node);
      if (specifier !== null) check(node, specifier);
    };

    return {
      Program: (node) => {
        if (!fromLayer) {
          context.report({
            node,
            loc: { line: 1, column: 0 },
            messageId: "unknownPath",
            data: { path: from },
          });
        }
      },
      ImportDeclaration: (node) => checkSource(node.source),
      ExportNamedDeclaration: (node) => checkSource(node.source),
      ExportAllDeclaration: (node) => checkSource(node.source),
      ImportExpression: (node) => checkSource(node.source),
      TSImportType: (node) =>
        checkSource(node.source ?? node.argument?.literal ?? node.argument),
      TSExternalModuleReference: (node) => checkSource(node.expression),
      "CallExpression[callee.name='require']": (node) =>
        checkSource(node.arguments[0]),
    };
  },
};

baiPlugin.rules["folder-direction"] = folderDirectionRule;

export const folderDirection = (options) => ({
  files: ["src/**/*.{ts,tsx}"],
  plugins: { bai: baiPlugin },
  rules: { "bai/folder-direction": ["error", options] },
});
