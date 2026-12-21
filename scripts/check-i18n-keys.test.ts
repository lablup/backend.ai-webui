// @ts-nocheck
import { collectKeys, lookup, missingReason } from "./check-i18n-keys.mjs";

const keysOf = (text: string, fileName = "Example.tsx") =>
  collectKeys(fileName, text).map(({ key }) => key);

describe("check-i18n-keys", () => {
  describe("collectKeys", () => {
    it("reads the literal first argument of t() with its line", () => {
      expect(
        collectKeys(
          "Example.tsx",
          "const a = t('button.Save');\nconst b = i18n.t(`button.Cancel`);\n",
        ),
      ).toEqual([
        { key: "button.Save", line: 1 },
        { key: "button.Cancel", line: 2 },
      ]);
    });

    it("reads a literal i18nKey attribute, with or without braces", () => {
      expect(
        keysOf(
          `<><Trans i18nKey="a.One" /><BAITrans i18nKey={'comp:X.Two'} /></>`,
        ),
      ).toEqual(["a.One", "comp:X.Two"]);
    });

    it("reads calls through a name t is destructured to", () => {
      expect(
        keysOf(
          "const { t: translate, tEn } = getTranslators(i18n);\nconst a = translate('a.One');\nconst b = tEn('a.Two');",
          "source.ts",
        ),
      ).toEqual(["a.One"]);
    });

    it("reads both literal branches of a conditional", () => {
      expect(keysOf("t(isOn ? 'a.On' : 'a.Off')")).toEqual(["a.On", "a.Off"]);
    });

    it("skips a key built at run time", () => {
      expect(keysOf("t(`a.${name}`); t(key); t(isOn ? key : other);")).toEqual(
        [],
      );
    });

    it("keeps the literal branch when the other one is built at run time", () => {
      expect(keysOf("t(isOn ? 'a.On' : key)")).toEqual(["a.On"]);
    });

    it("skips a call that passes its own default text", () => {
      expect(
        keysOf(
          "t('a.One', 'One'); t('a.Two', { count, defaultValue: 'Two' });",
        ),
      ).toEqual([]);
    });

    it("still reads a call whose options carry no default", () => {
      expect(keysOf("t('a.One', { name })")).toEqual(["a.One"]);
    });

    it("ignores comments, other callees and plain strings", () => {
      expect(
        keysOf(
          [
            "// t('a.LineComment')",
            "const x = <>{/* <p>{t('a.JsxComment')}</p> */}</>;",
            "import('a.Import'); format('a.Other'); const s = \"t('a.InString')\";",
          ].join("\n"),
        ),
      ).toEqual([]);
    });

    it("parses a .ts file whose angle brackets are not JSX", () => {
      expect(keysOf("const v = <string>t('a.One');", "helper.ts")).toEqual([
        "a.One",
      ]);
    });
  });

  describe("missingReason", () => {
    const catalog = {
      button: { Save: "Save" },
      "comp:BAITable": { SettingTable: "Table settings" },
      item: { Count_one: "{{count}} item", Count_other: "{{count}} items" },
    };

    it("finds a nested key, and a group named with a colon", () => {
      expect(lookup(catalog, "button.Save")).toBe("Save");
      expect(missingReason(catalog, "button.Save")).toBeNull();
      expect(missingReason(catalog, "comp:BAITable.SettingTable")).toBeNull();
    });

    it("reports a key that is absent", () => {
      expect(missingReason(catalog, "button.Sav")).toBe("not in");
      expect(missingReason(catalog, "nothing.Here.AtAll")).toBe("not in");
    });

    it("reports a key that names a group instead of a string", () => {
      expect(missingReason(catalog, "button")).toBe(
        "a group of keys, not a string, in",
      );
    });

    it("accepts a key that exists only in its plural forms", () => {
      expect(missingReason(catalog, "item.Count")).toBeNull();
    });

    it("does not read inherited properties as keys", () => {
      expect(missingReason(catalog, "button.toString")).toBe("not in");
    });
  });
});
