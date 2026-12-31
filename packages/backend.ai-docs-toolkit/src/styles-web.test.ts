/**
 * Unit tests for the website stylesheet generator (styles-web.ts).
 *
 * Run: pnpm --filter backend.ai-docs-toolkit test
 *
 * Coverage:
 *   - The ultrawide shell cap: --bai-layout-max is defined and .doc-page is
 *     capped and centered by it.
 *   - The flat rail: the in-flow sider shares the page surface (its old
 *     3/255 tint became an unbounded band once the shell was centered),
 *     while the mobile drawer overlay keeps a surface of its own.
 *   - The rail grid: the two full-bleed sticky bars (topbar, version banner)
 *     inset their content by centering-gutter + --bai-rail-inset, so the
 *     brand and the banner icon stay on the sider's grid line at every
 *     viewport width instead of shifting as the cap is crossed.
 *   - The rails' scrollbars: hidden until hover or keyboard focus.
 *   - The rails' edge fade: only where a scroll timeline can drive it.
 *   - The version row's separator: an inset ::after matching
 *     .doc-toc__divider, rather than a border spanning the sider edge to
 *     edge, plus the uniform 14px rhythm around it.
 *   - The dark theme: both dark blocks declare the same tokens, text tokens
 *     are readable on the dark page, and `branding.dark` reaches both.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { generateWebsiteStyles } from "./styles-web.js";
import type { StyleBrandingTokens } from "./styles-web.js";

/**
 * The stylesheet is heavily commented, and those comments name the very
 * tokens these tests assert on. Matching against raw CSS would let a
 * comment satisfy an assertion — so every test works on stripped output.
 */
function styles(branding?: StyleBrandingTokens): string {
  return generateWebsiteStyles(branding).replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Extract the body of the first rule whose selector matches exactly. */
function ruleBody(css: string, selector: string): string {
  const idx = css.indexOf(`\n${selector} {`);
  assert.notEqual(idx, -1, `expected a "${selector}" rule in the stylesheet`);
  const start = css.indexOf("{", idx);
  const end = css.indexOf("}", start);
  return css.slice(start + 1, end);
}

test("generateWebsiteStyles — the in-flow rail is flat, the drawer keeps its surface", () => {
  const css = styles();

  // The capped shell detaches the rail from the viewport edge, so a tint
  // that is only 3/255 from --bai-bg reads as an unbounded band. The rail
  // must therefore share the page surface and lean on its border instead.
  const sider = ruleBody(css, ".doc-sidebar");
  assert.match(
    sider,
    /background:\s*var\(--bai-bg\);/,
    "the in-flow rail must use the page surface, not a near-invisible tint",
  );
  assert.ok(
    !/--bai-bg-sider/.test(sider),
    "the in-flow rail must not reintroduce --bai-bg-sider",
  );
  assert.match(
    sider,
    /border-right:\s*1px solid var\(--bai-border\);/,
    "with the tint gone, the border is the only thing separating rail from article",
  );

  // ...but the ≤880px drawer is a fixed overlay above the article, so it
  // does need a surface of its own. Guard that the flattening above was
  // not applied to it wholesale.
  assert.match(
    css,
    /body\.bai-drawer-open \.doc-sidebar \{[^}]*background:\s*var\(--bai-bg-sider\);/s,
    "the mobile drawer overlay should keep its own surface",
  );
});

test("generateWebsiteStyles — the TOC mirrors the rail's separator", () => {
  // The two hairlines are now the whole separation story, so they have to
  // stay symmetric; losing one leaves the shell visibly lopsided.
  const toc = ruleBody(styles(), ".doc-toc");
  assert.match(toc, /border-left:\s*1px solid var\(--bai-border\);/);
});

test("generateWebsiteStyles — the rails' scrollbars show only on hover or keyboard focus", () => {
  const css = styles();
  const start = css.indexOf(
    "@media (hover: hover) and (forced-colors: none) {\n  .doc-sidebar,",
  );
  assert.notEqual(start, -1, "expected the rail scrollbar block");
  const block = css.slice(start, css.indexOf("\n}\n", start));

  assert.match(
    block,
    /\.doc-sidebar,\s*\.doc-toc \{\s*--bai-rail-thumb: transparent;/,
  );
  assert.match(
    block,
    /:is\(\s*:hover,\s*:focus-visible,\s*:has\(:focus-visible\)\s*\) \{\s*--bai-rail-thumb: var\(--bai-text-3\);/,
  );
  // A browser that supports both ignores ::-webkit-scrollbar as soon as
  // scrollbar-color is set, so the standard properties stay in the guard.
  const guard = block.indexOf("@supports not selector(::-webkit-scrollbar)");
  assert.notEqual(guard, -1);
  assert.ok(
    !/scrollbar-(color|width):/.test(block.slice(0, guard)),
    "the standard scrollbar properties must stay inside the @supports guard",
  );
});

test("generateWebsiteStyles — the rails' edge fade is limited to browsers that can drive it by scroll", () => {
  const css = styles();
  const guard = css.indexOf("@supports (animation-timeline: scroll())");
  assert.notEqual(guard, -1);

  // Without the scroll timeline the animation would run on time and leave
  // the rails faded at the top with nothing scrolled.
  const block = css.slice(guard, css.indexOf("\n}\n", guard));
  assert.match(block, /animation-timeline: scroll\(self\), scroll\(self\);/);
  assert.match(block, /mask:/);
  assert.ok(!css.slice(0, guard).includes("animation: bai-rail-fade"));
  for (const side of ["top", "bottom"]) {
    assert.match(
      css,
      new RegExp(`@property --bai-fade-${side} \\{[^}]*initial-value: 0px;`),
    );
  }
});

test("generateWebsiteStyles — the active TOC bar stays on the list's line at every level", () => {
  const css = styles();

  // Indenting the <li> would move the link's left border, which is the
  // active bar, off the line. The indent has to be inside the link.
  assert.ok(
    !/\n\.doc-toc__item--h[23] \{/.test(css),
    "a level must not style its list item box",
  );
  const h3 = ruleBody(css, ".doc-toc__item--h3 > .doc-toc__link");
  assert.match(h3, /padding-left:\s*26px;/);
  assert.ok(!/margin|border/.test(h3), "a level must not move the bar");

  // Equal specificity: hover and active win only by coming later.
  const order = [
    ".doc-toc__item--h2 > .doc-toc__link {",
    ".doc-toc__link:hover {",
    ".doc-toc__link.is-active {",
  ].map((selector) => css.indexOf(`\n${selector}`));
  assert.ok(!order.includes(-1));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test("generateWebsiteStyles — the version row is separated by an inset rule", () => {
  const css = styles();

  // A border-bottom here would sit outside the padding box and span the
  // sider edge to edge. The separator has to be inset like the TOC's, and
  // inset by exactly the rail grid so it starts under the VERSION label.
  const row = ruleBody(css, ".doc-sidebar-version");
  assert.ok(
    !/border-bottom/.test(row),
    "the version row must not use a full-width border-bottom as its separator",
  );
  assert.match(
    row,
    /position:\s*relative;/,
    "the row must stay the containing block for its ::after separator",
  );

  const rule = ruleBody(css, ".doc-sidebar-version::after");
  for (const decl of [
    /left:\s*24px;/,
    /right:\s*24px;/,
    /height:\s*1px;/,
    /background:\s*var\(--bai-border-soft\);/,
  ]) {
    assert.match(rule, decl, `inset separator should declare ${decl}`);
  }

  // Same weight and token as the divider it is copying, so the two rails
  // separate their sections identically.
  const tocDivider = ruleBody(css, ".doc-toc__divider");
  assert.match(tocDivider, /height:\s*1px;/);
  assert.match(tocDivider, /background:\s*var\(--bai-border-soft\);/);
});

test("generateWebsiteStyles — images keep the light page color in the dark theme", () => {
  const css = styles();

  // One declaration in the whole sheet: neither dark block redefines it, and
  // the light page color reads it, so the two cannot drift apart.
  assert.equal(css.match(/--bai-bg-light:/g)?.length, 1);
  assert.match(css, /--bai-bg:\s*var\(--bai-bg-light\);/);

  assert.match(
    css,
    /\.doc-image,\s*\.chapter img \{\s*background:\s*var\(--bai-bg-light\);\s*\}/,
  );
  assert.ok(
    !/background/.test(ruleBody(css, "figure .doc-image")),
    "no later image rule may put the theme's page color back",
  );
});

test("generateWebsiteStyles — defines the ultrawide shell cap token", () => {
  const css = styles();
  assert.match(
    css,
    /--bai-layout-max:\s*1536px;/,
    "the shell cap token should be declared on :root",
  );
});

test("generateWebsiteStyles — .doc-page is capped and centered by the shell token", () => {
  const body = ruleBody(styles(), ".doc-page");
  assert.match(body, /max-width:\s*var\(--bai-layout-max\);/);
  assert.match(
    body,
    /margin-inline:\s*auto;/,
    "the capped grid must be centered, otherwise the whole shell hugs the left edge",
  );
});

test("generateWebsiteStyles — defines the rail grid inset", () => {
  const css = styles();
  assert.match(
    css,
    /--bai-rail-inset:\s*24px;/,
    "the rail grid line should be declared on :root",
  );
});

test("generateWebsiteStyles — full-bleed bars hold the rail grid at every width", () => {
  const css = styles();
  // The bars stay full-bleed (background + border span the viewport) and only
  // their inline padding grows. The padding must be centering-gutter PLUS the
  // rail inset, so the brand sits at shell+inset on both sides of the cap.
  // The tempting max(inset, gutter) form drops the inset term once the gutter
  // wins, which snaps the brand to shell+0 and visibly shifts the grid as the
  // window is resized past the cap — assert against that regression too.
  for (const selector of [".bai-topbar", ".docs-banner"] as const) {
    const body = ruleBody(css, selector);
    const declaration = body.match(/padding-inline:[^;]*;/s)?.[0] ?? "";
    assert.ok(
      declaration,
      `${selector} should declare padding-inline for the rail grid`,
    );
    const normalized = declaration.replace(/\s+/g, " ");
    assert.ok(
      normalized.includes("max(0px, (100% - var(--bai-layout-max)) / 2)"),
      `${selector} should grow by the centering gutter, got: ${normalized}`,
    );
    assert.ok(
      normalized.includes("var(--bai-rail-inset)"),
      `${selector} should add the rail inset on top of the gutter`,
    );
    // The only max() allowed is the one flooring the gutter at zero. A
    // non-zero floor (max(20px, gutter)) is the regression: it swallows the
    // inset once the gutter wins, snapping the brand to shell+0.
    const maxFloors = [...normalized.matchAll(/max\(\s*([^,]+),/g)].map((m) =>
      m[1].trim(),
    );
    assert.deepEqual(
      maxFloors,
      ["0px"],
      `${selector} may only clamp the gutter at 0px — a non-zero max() floor ` +
        `drops the inset above the cap and shifts the grid. Got: ${normalized}`,
    );
    assert.ok(
      !/max-width/.test(body),
      `${selector} must stay full-bleed (no max-width) so its background spans the viewport`,
    );
  }
});

test("generateWebsiteStyles — the rail's three vertical gaps are uniform", () => {
  const css = styles();

  // The version block used to read top-heavy: 14px above the switcher pill,
  // 10px from the pill down to the separator, then 16px from the separator
  // to the first nav item. All three are now 14px, box to box, and each
  // comes from exactly one declaration so none can drift alone.
  const row = ruleBody(css, ".doc-sidebar-version");
  assert.match(
    row,
    /padding:\s*14px 24px;/,
    "symmetric padding makes the gap above the pill equal the gap below it",
  );

  const scroll = ruleBody(css, ".doc-sidebar__scroll");
  assert.match(
    scroll,
    /padding:\s*14px 8px 24px;/,
    "the scrollport's padding-top is the sole owner of the separator -> first item gap",
  );

  // If the intro regained a top margin the gap would become a sum again
  // (the exact bug this replaced), so pin it to zero.
  const intro = ruleBody(css, ".doc-sidebar-intro");
  assert.match(
    intro,
    /margin:\s*0 6px 4px;/,
    "the first item must not add its own top margin on top of the scrollport padding",
  );
});

/** Custom properties declared in the first block that opens with `opener`. */
function tokens(css: string, opener: string): Record<string, string> {
  const idx = css.indexOf(`${opener} {`);
  assert.notEqual(idx, -1, `expected a "${opener}" block in the stylesheet`);
  const start = css.indexOf("{", idx) + 1;
  const body = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]),
  );
}

const EXPLICIT_DARK = '\n[data-theme="dark"]';
const SYSTEM_DARK = ":root:not([data-theme])";

/** WCAG contrast ratio of two `#rrggbb` colors. */
function contrast(a: string, b: string): number {
  const [hi, lo] = [a, b]
    .map((hex) => {
      const [r, g, bl] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    })
    .sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("generateWebsiteStyles — both dark theme blocks declare the same tokens", () => {
  for (const css of [styles(), styles({ dark: { primaryColor: "#A8C7FA" } })]) {
    assert.deepEqual(tokens(css, SYSTEM_DARK), tokens(css, EXPLICIT_DARK));
  }
});

test("generateWebsiteStyles — blockquote and notice text is readable on the dark page", () => {
  const dark = tokens(styles(), EXPLICIT_DARK);
  for (const token of [
    "--ifm-color-emphasis-800",
    "--ifm-color-emphasis-1000",
  ]) {
    assert.ok(dark[token], `${token} has no dark value`);
    const ratio = contrast(dark[token], dark["--bai-bg"]);
    assert.ok(ratio >= 7, `${token} has contrast ${ratio.toFixed(2)}`);
  }
});

test("generateWebsiteStyles — without dark brand colors the light ones stay", () => {
  const dark = tokens(styles({ primaryColor: "#0B57D0" }), EXPLICIT_DARK);
  for (const token of [
    "--bai-primary",
    "--bai-primary-hover",
    "--bai-primary-active",
  ]) {
    assert.equal(dark[token], undefined, `${token} is overridden`);
  }
  assert.match(dark["--bai-primary-soft"], /^color-mix\(/);
});

test("generateWebsiteStyles — text on a primary fill follows the color of that fill", () => {
  const light = tokens(styles(), ":root");
  assert.equal(light["--bai-on-primary"], "#FFFFFF");
  assert.equal(light["--bai-on-primary-hover"], "#FFFFFF");

  // A fill that keeps its light theme color keeps its white text.
  const dark = (colors: StyleBrandingTokens["dark"]) => {
    const t = tokens(styles({ dark: colors }), EXPLICIT_DARK);
    return [t["--bai-on-primary"], t["--bai-on-primary-hover"]];
  };
  const page = "var(--bai-bg)";
  assert.deepEqual(dark(undefined), [undefined, undefined]);
  assert.deepEqual(dark({ primaryColor: "#A8C7FA" }), [page, undefined]);
  assert.deepEqual(dark({ primaryColorHover: "#C2D7FB" }), [undefined, page]);

  // Every rule filled with a primary color uses the text token of that fill.
  const css = styles();
  const fills = [
    ...css.matchAll(
      /\n([^\n{}]+) \{([^}]*background: var\(--bai-primary(-hover)?\);[^}]*)\}/g,
    ),
  ].filter(([, , body]) => /[^-]color:/.test(body));
  assert.ok(fills.length >= 3, `found ${fills.length} filled rules`);
  for (const [, selector, body, hover = ""] of fills) {
    assert.ok(
      body.includes(`\n  color: var(--bai-on-primary${hover});`),
      `${selector} does not use --bai-on-primary${hover}`,
    );
  }
});

test("generateWebsiteStyles — branding.dark applies to the dark theme only", () => {
  const css = styles({
    primaryColor: "#0B57D0",
    dark: {
      primaryColor: "#A8C7FA",
      primaryColorHover: "#C2D7FB",
      primaryColorActive: "#7CACF8",
      primaryColorSoft: "#1B2A41",
    },
  });
  assert.equal(tokens(css, ":root")["--bai-primary"], "#0B57D0");
  const dark = tokens(css, EXPLICIT_DARK);
  assert.equal(dark["--bai-primary"], "#A8C7FA");
  assert.equal(dark["--bai-primary-hover"], "#C2D7FB");
  assert.equal(dark["--bai-primary-active"], "#7CACF8");
  assert.equal(dark["--bai-primary-soft"], "#1B2A41");
  assert.throws(
    () => styles({ dark: { primaryColor: "red;}" } }),
    /branding\.dark\.primaryColor/,
  );
});
