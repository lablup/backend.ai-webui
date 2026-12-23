// `no-restricted-imports` pattern entries (object form) shared by react/ and
// backend.ai-ui (ADR 0059).

import { baiPlugin } from "./plugin.js";

export const lodashImportBans = [
  {
    group: ["lodash", "lodash/*"],
    message:
      "Import lodash-es as a namespace instead: import * as _ from 'lodash-es'. The CommonJS lodash cannot be tree-shaken.",
  },
];

// lodash-es itself must be a namespace import bound to `_`; that is the
// `bai/lodash-namespace-import` rule (plugin.js), wired by this block.
export const lodashNamespaceImport = {
  plugins: { bai: baiPlugin },
  rules: { "bai/lodash-namespace-import": "error" },
};

// ui-common component -> the BUI wrapper that replaces it. Types and helpers on
// the same subpath stay importable; only the component names are banned.
export const buiWrappers = [
  { subpath: "Card", components: { Card: "BAICard" }, files: ["BAICard"] },
  {
    subpath: "MetadataList",
    components: {
      MetadataList: "BAIMetadataList",
      MetadataListItem: "BAIMetadataListItem",
    },
    files: ["BAIMetadataList"],
  },
  {
    subpath: "TabList",
    components: { TabList: "BAITabList" },
    files: ["BAITabList"],
  },
];

export const buiWrapperImportBans = buiWrappers.map(
  ({ subpath, components }) => ({
    regex: `^@lablup/ui-common(/${subpath})?$`,
    importNames: Object.keys(components),
    message: `Use the BUI wrapper from 'backend.ai-ui': ${Object.entries(
      components,
    )
      .map(([component, wrapper]) => `${component} -> ${wrapper}`)
      .join(", ")}.`,
  }),
);

// The wrapper sources themselves, which render the ui-common component.
export const buiWrapperFiles = buiWrappers.flatMap(({ files }) =>
  files.map((name) => `src/components/${name}.tsx`),
);
