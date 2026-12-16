import {
  compareBaselines,
  validateBaseline,
} from "./check-eslint-suppressions.mjs";

const always = () => true;
const entry = (count: number) => ({ count });

describe("compareBaselines", () => {
  it("passes when a rule's total stays the same or shrinks", () => {
    const base = { "src/a.tsx": { "rule-a": entry(2) } };
    const head = { "src/a.tsx": { "rule-a": entry(1) } };
    const result = compareBaselines(base, head, always);
    expect(result.errors).toEqual([]);
    expect(result.grown).toEqual([]);
    expect(result.shrunk).toEqual(["rule-a: 2 -> 1"]);
  });

  it("fails when an existing rule's total grows", () => {
    const base = { "src/a.tsx": { "rule-a": entry(1) } };
    const head = {
      "src/a.tsx": { "rule-a": entry(1) },
      "src/b.tsx": { "rule-a": entry(1) },
    };
    expect(compareBaselines(base, head, always).grown).toEqual([
      "rule-a: 1 -> 2",
    ]);
  });

  it("lets a violation move between files when the rule's total holds", () => {
    const base = { "src/old.tsx": { "rule-a": entry(1) } };
    const head = { "src/new.tsx": { "rule-a": entry(1) } };
    const result = compareBaselines(base, head, always);
    expect(result.grown).toEqual([]);
    expect(result.shrunk).toEqual([]);
  });

  it("reports a rule the base held nothing for as introduced, not grown", () => {
    const head = { "src/a.tsx": { "rule-new": entry(3) } };
    const result = compareBaselines({}, head, always);
    expect(result.grown).toEqual([]);
    expect(result.introduced).toEqual(["rule-new: 3"]);
  });

  it("fails an introduced rule when the ESLint config did not change", () => {
    const head = { "src/a.tsx": { "rule-new": entry(1) } };
    const result = compareBaselines({}, head, always, false);
    expect(result.errors).toEqual([
      "introduces rule-new: 1 without changing the package's ESLint config; fix the violation instead",
    ]);
  });

  it("fails on an entry whose file no longer exists", () => {
    const head = { "src/gone.tsx": { "rule-a": entry(1) } };
    const result = compareBaselines(
      head,
      head,
      (file) => file !== "src/gone.tsx",
    );
    expect(result.errors).toEqual([
      "src/gone.tsx: the file no longer exists; run lint:prune",
    ]);
  });
});

describe("validateBaseline", () => {
  it("accepts an empty baseline", () => {
    expect(validateBaseline({})).toEqual([]);
  });

  it("rejects a baseline for a shared no-restricted-* rule", () => {
    expect(
      validateBaseline({ "src/a.tsx": { "no-restricted-syntax": entry(1) } }),
    ).toEqual([
      "src/a.tsx no-restricted-syntax: a shared rule cannot have a baseline; give the restriction its own rule id",
    ]);
  });

  it("rejects a count that is not a positive integer", () => {
    expect(
      validateBaseline({ "src/a.tsx": { "rule-a": { count: 0 } } }),
    ).toEqual(["src/a.tsx rule-a: count must be a positive integer"]);
  });
});
