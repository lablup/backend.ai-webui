/**
 * Unit tests for config.ts (FR-2726).
 *
 * Run: pnpm --filter backend.ai-docs-toolkit test
 *      (which executes `tsx --test src/config.test.ts`)
 *
 * Coverage:
 *   - validateCssColor: hex / rgb / hsl / name + injection-vector rejection.
 *   - resolveBranding: defaults, overrides, logoDark fallback, subLabel
 *     normalization (string vs map vs missing), invalid color rejection.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "path";
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_PRIMARY_COLOR_ACTIVE,
  DEFAULT_PRIMARY_COLOR_HOVER,
  DEFAULT_PRIMARY_COLOR_SOFT,
  resolveBranding,
  resolveConfig,
  resolveLegacyDocsUrl,
  validateCssColor,
  validateFontFamily,
  validateFontWeight,
  validateFontStyle,
} from "./config.js";

describe("validateCssColor", () => {
  it("accepts hex 3/6/8 digit forms", () => {
    assert.equal(validateCssColor("#fff", "x"), "#fff");
    assert.equal(validateCssColor("#FF7A00", "x"), "#FF7A00");
    assert.equal(validateCssColor("#11223344", "x"), "#11223344");
  });

  it("accepts rgb / rgba / hsl / hsla", () => {
    assert.equal(validateCssColor("rgb(255, 122, 0)", "x"), "rgb(255, 122, 0)");
    assert.equal(
      validateCssColor("rgba(255, 122, 0, 0.5)", "x"),
      "rgba(255, 122, 0, 0.5)",
    );
    assert.equal(
      validateCssColor("hsl(20, 100%, 50%)", "x"),
      "hsl(20, 100%, 50%)",
    );
  });

  it("accepts named CSS colors", () => {
    assert.equal(validateCssColor("orange", "x"), "orange");
    assert.equal(validateCssColor("transparent", "x"), "transparent");
  });

  it("trims surrounding whitespace", () => {
    assert.equal(validateCssColor("  #FF7A00  ", "x"), "#FF7A00");
  });

  it("rejects empty / whitespace-only values", () => {
    assert.throws(() => validateCssColor("", "branding.primaryColor"), /empty/);
    assert.throws(
      () => validateCssColor("   ", "branding.primaryColor"),
      /empty/,
    );
  });

  it("rejects CSS-injection vectors (semicolons, braces, comment delim)", () => {
    // The classic break-out attempt: terminate the declaration and inject.
    assert.throws(
      () =>
        validateCssColor("red; background: url(evil)", "branding.primaryColor"),
      /forbidden characters/,
    );
    assert.throws(
      () =>
        validateCssColor(
          "red} body { background: black",
          "branding.primaryColor",
        ),
      /forbidden characters/,
    );
    assert.throws(
      () => validateCssColor("red /* comment */", "branding.primaryColor"),
      /forbidden characters/,
    );
    assert.throws(
      () => validateCssColor("red\nbackground: black", "branding.primaryColor"),
      /forbidden characters/,
    );
  });

  it("rejects strings that don't match a known CSS color form", () => {
    assert.throws(
      () => validateCssColor("not-a-color", "x"),
      /invalid CSS color/,
    );
    assert.throws(() => validateCssColor("#zzz", "x"), /invalid CSS color/);
    assert.throws(() => validateCssColor("rgb(", "x"), /invalid CSS color/);
  });
});

describe("resolveBranding", () => {
  const projectRoot = path.resolve("/tmp/fake-project-root");

  it("returns BAI defaults when raw config is undefined", () => {
    const result = resolveBranding(undefined, projectRoot);
    assert.equal(result.primaryColor, DEFAULT_PRIMARY_COLOR);
    assert.equal(result.primaryColorHover, DEFAULT_PRIMARY_COLOR_HOVER);
    assert.equal(result.primaryColorActive, DEFAULT_PRIMARY_COLOR_ACTIVE);
    assert.equal(result.primaryColorSoft, DEFAULT_PRIMARY_COLOR_SOFT);
    assert.equal(result.logoLight, null);
    assert.equal(result.logoDark, null);
    assert.deepEqual(result.subLabel, {});
  });

  it("keeps only the configured dark theme colors", () => {
    assert.deepEqual(resolveBranding(undefined, projectRoot).dark, {});
    assert.deepEqual(
      resolveBranding({ dark: { primaryColor: " #A8C7FA " } }, projectRoot)
        .dark,
      { primaryColor: "#A8C7FA" },
    );
  });

  it("names the field of an invalid dark theme color", () => {
    assert.throws(
      () =>
        resolveBranding(
          { dark: { primaryColorHover: "red; } body { color: red" } },
          projectRoot,
        ),
      /branding\.dark\.primaryColorHover/,
    );
  });

  it("applies brand color overrides verbatim", () => {
    const result = resolveBranding(
      {
        primaryColor: "#123456",
        primaryColorHover: "#234567",
        primaryColorActive: "#345678",
        primaryColorSoft: "rgba(0, 0, 0, 0.1)",
      },
      projectRoot,
    );
    assert.equal(result.primaryColor, "#123456");
    assert.equal(result.primaryColorHover, "#234567");
    assert.equal(result.primaryColorActive, "#345678");
    assert.equal(result.primaryColorSoft, "rgba(0, 0, 0, 0.1)");
  });

  it("rejects an invalid brand color with a clear error", () => {
    assert.throws(
      () =>
        resolveBranding(
          { primaryColor: "red; background: url(evil)" },
          projectRoot,
        ),
      /branding\.primaryColor.+forbidden/,
    );
  });

  it("resolves logo paths relative to projectRoot", () => {
    const result = resolveBranding(
      { logoLight: "manifest/light.svg", logoDark: "manifest/dark.svg" },
      projectRoot,
    );
    assert.equal(
      result.logoLight,
      path.resolve(projectRoot, "manifest/light.svg"),
    );
    assert.equal(
      result.logoDark,
      path.resolve(projectRoot, "manifest/dark.svg"),
    );
  });

  it("falls back logoDark to logoLight when only logoLight is set", () => {
    const result = resolveBranding(
      { logoLight: "manifest/light.svg" },
      projectRoot,
    );
    assert.equal(
      result.logoLight,
      path.resolve(projectRoot, "manifest/light.svg"),
    );
    assert.equal(result.logoDark, result.logoLight);
  });

  it("normalizes a string subLabel into a default-keyed map", () => {
    const result = resolveBranding({ subLabel: "Manual" }, projectRoot);
    assert.deepEqual(result.subLabel, { default: "Manual" });
  });

  it("preserves a per-language subLabel map", () => {
    const result = resolveBranding(
      {
        subLabel: { en: "Manual", ko: "매뉴얼", default: "Docs" },
      },
      projectRoot,
    );
    assert.deepEqual(result.subLabel, {
      en: "Manual",
      ko: "매뉴얼",
      default: "Docs",
    });
  });
});

describe("resolveLegacyDocsUrl (FR-2733)", () => {
  it("returns null when the value is undefined", () => {
    assert.equal(resolveLegacyDocsUrl(undefined), null);
  });

  it("returns null for an empty / whitespace-only string", () => {
    assert.equal(resolveLegacyDocsUrl(""), null);
    assert.equal(resolveLegacyDocsUrl("   "), null);
    assert.equal(resolveLegacyDocsUrl("\t\n"), null);
  });

  it("returns the trimmed URL for a well-formed https:// value", () => {
    assert.equal(
      resolveLegacyDocsUrl("https://example.test/legacy"),
      "https://example.test/legacy",
    );
    assert.equal(
      resolveLegacyDocsUrl("  https://example.test/legacy  "),
      "https://example.test/legacy",
    );
  });

  it("accepts http:// (less common but legal for internal mirrors)", () => {
    assert.equal(
      resolveLegacyDocsUrl("http://internal.example/legacy"),
      "http://internal.example/legacy",
    );
  });

  it("rejects malformed URLs with a clear error", () => {
    assert.throws(
      () => resolveLegacyDocsUrl("not a url"),
      /legacyDocsUrl: invalid URL/,
    );
    assert.throws(
      () => resolveLegacyDocsUrl("/relative/path"),
      /legacyDocsUrl: invalid URL/,
    );
  });

  it("rejects unsupported protocols (javascript:, file:, etc.)", () => {
    assert.throws(
      () => resolveLegacyDocsUrl("javascript:alert(1)"),
      /unsupported protocol/,
    );
    assert.throws(
      () => resolveLegacyDocsUrl("file:///etc/passwd"),
      /unsupported protocol/,
    );
  });
});

describe("resolveConfig — legacyDocsUrl (FR-2733)", () => {
  const projectRoot = path.resolve("/tmp/fake-project-root");
  const baseConfig = {
    title: "Docs",
    company: "Lablup",
    projectRoot,
  };

  it("defaults to null when the field is omitted", () => {
    const resolved = resolveConfig({ ...baseConfig });
    assert.equal(resolved.legacyDocsUrl, null);
  });

  it("normalizes empty / whitespace values to null", () => {
    assert.equal(
      resolveConfig({ ...baseConfig, legacyDocsUrl: "" }).legacyDocsUrl,
      null,
    );
    assert.equal(
      resolveConfig({ ...baseConfig, legacyDocsUrl: "   " }).legacyDocsUrl,
      null,
    );
  });

  it("preserves a well-formed https URL verbatim", () => {
    const resolved = resolveConfig({
      ...baseConfig,
      legacyDocsUrl: "https://legacy.example/manual",
    });
    assert.equal(resolved.legacyDocsUrl, "https://legacy.example/manual");
  });

  it("throws on a malformed URL", () => {
    assert.throws(
      () =>
        resolveConfig({
          ...baseConfig,
          legacyDocsUrl: "not-a-valid-url",
        }),
      /legacyDocsUrl/,
    );
  });
});

describe("validateFontFamily", () => {
  it("accepts letters, digits, spaces, hyphens, underscores", () => {
    assert.equal(validateFontFamily("NanumSquare"), "NanumSquare");
    assert.equal(validateFontFamily("Noto Sans KR"), "Noto Sans KR");
    assert.equal(validateFontFamily("My_Font-2"), "My_Font-2");
  });

  it("trims surrounding whitespace", () => {
    assert.equal(validateFontFamily("  NanumSquare  "), "NanumSquare");
  });

  it("rejects empty values", () => {
    assert.throws(() => validateFontFamily(""), /empty/);
    assert.throws(() => validateFontFamily("   "), /empty/);
  });

  it("rejects CSS-injection vectors", () => {
    assert.throws(() => validateFontFamily('X"; } body { color: red'), /invalid/);
    assert.throws(() => validateFontFamily("X;}"), /invalid/);
    assert.throws(() => validateFontFamily("X</style>"), /invalid/);
  });

  it("labels the error with the caller-provided field name", () => {
    assert.throws(
      () => validateFontFamily(";", "theme.fontFamily"),
      /theme\.fontFamily/,
    );
  });
});

describe("validateFontWeight", () => {
  it("passes finite numbers through", () => {
    assert.equal(validateFontWeight(400), 400);
    assert.equal(validateFontWeight(700), 700);
  });

  it("accepts CSS weight keywords and numeric ranges", () => {
    assert.equal(validateFontWeight("normal"), "normal");
    assert.equal(validateFontWeight("bold"), "bold");
    assert.equal(validateFontWeight("100 900"), "100 900");
    assert.equal(validateFontWeight("  600  "), "600");
  });

  it("rejects the relative keywords bolder/lighter (invalid in @font-face)", () => {
    assert.throws(() => validateFontWeight("bolder"), /invalid font weight/);
    assert.throws(() => validateFontWeight("lighter"), /invalid font weight/);
  });

  it("rejects non-finite numbers and CSS-injection vectors", () => {
    assert.throws(() => validateFontWeight(Number.NaN), /invalid font weight/);
    assert.throws(() => validateFontWeight("700; }"), /invalid font weight/);
    assert.throws(
      () => validateFontWeight("400 } body { color: red"),
      /invalid font weight/,
    );
  });
});

describe("validateFontStyle", () => {
  it("accepts normal, italic, and oblique within the -90deg..90deg range", () => {
    assert.equal(validateFontStyle("normal"), "normal");
    assert.equal(validateFontStyle("italic"), "italic");
    assert.equal(validateFontStyle("oblique"), "oblique");
    assert.equal(validateFontStyle("oblique 10deg"), "oblique 10deg");
    assert.equal(validateFontStyle("oblique -90deg"), "oblique -90deg");
    assert.equal(validateFontStyle("oblique 90deg"), "oblique 90deg");
    assert.equal(validateFontStyle("  italic  "), "italic");
  });

  it("rejects oblique angles outside the -90deg..90deg range", () => {
    assert.throws(() => validateFontStyle("oblique 1000deg"), /between -90deg and 90deg/);
    assert.throws(() => validateFontStyle("oblique -91deg"), /between -90deg and 90deg/);
  });

  it("rejects CSS-injection vectors", () => {
    assert.throws(() => validateFontStyle("italic; }"), /invalid font style/);
    assert.throws(
      () => validateFontStyle('normal"; } body { color: red'),
      /invalid font style/,
    );
  });
});

describe("resolveConfig — pdfFontFaces & theme", () => {
  const projectRoot = path.resolve("/tmp/fake-project-root");
  const baseConfig = {
    title: "Docs",
    company: "Lablup",
    projectRoot,
  };

  it("defaults pdfFontFaces to an empty array", () => {
    const resolved = resolveConfig({ ...baseConfig });
    assert.deepEqual(resolved.pdfFontFaces, []);
  });

  it("absolutizes font paths against projectRoot and keeps descriptors", () => {
    const resolved = resolveConfig({
      ...baseConfig,
      pdfFontFaces: [
        {
          family: "NanumSquare",
          path: "./assets/fonts/NanumSquareRegular.ttf",
          weight: 400,
          style: "normal",
        },
      ],
    });
    assert.deepEqual(resolved.pdfFontFaces, [
      {
        family: "NanumSquare",
        path: path.join(projectRoot, "assets/fonts/NanumSquareRegular.ttf"),
        weight: 400,
        style: "normal",
      },
    ]);
  });

  it("rejects an injection-shaped family name at resolve time", () => {
    assert.throws(
      () =>
        resolveConfig({
          ...baseConfig,
          pdfFontFaces: [{ family: 'X"; }', path: "./x.ttf" }],
        }),
      /invalid font family/,
    );
  });

  it("passes the raw theme override through", () => {
    const resolved = resolveConfig({
      ...baseConfig,
      theme: { fontFamily: "NanumSquare" },
    });
    assert.deepEqual(resolved.theme, { fontFamily: "NanumSquare" });
    assert.equal(resolveConfig({ ...baseConfig }).theme, undefined);
  });
});
