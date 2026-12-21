// `no-restricted-imports` pattern entries (object form) shared by react/ and
// backend.ai-ui (ADR 0059).

export const lodashImportBans = [
  {
    group: ["lodash", "lodash/*"],
    message:
      "Import lodash functions by name from 'lodash-es': import { sumBy } from 'lodash-es'.",
  },
  {
    group: ["lodash-es"],
    importNames: ["default"],
    message:
      "Import lodash-es functions by name (import { sumBy } from 'lodash-es'). The default export is all of lodash and cannot be tree-shaken.",
  },
];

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
