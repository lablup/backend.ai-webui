import { ESLint, RuleTester } from "eslint";
import { noRoundedSizeValueRule } from "eslint-config-bai";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const IMPORT = "import { convertToBinaryUnit } from 'backend.ai-ui';\n";
const CALL = "convertToBinaryUnit(x, 'auto')";

const withImport = (code: string) => IMPORT + code;
const invalid = (code: string) => ({
  code: withImport(code),
  errors: [{ messageId: "roundedValue" }],
});

new RuleTester({ languageOptions: { parser: tseslint.parser } }).run(
  "no-rounded-size-value",
  noRoundedSizeValueRule,
  {
    valid: [
      `${CALL}?.displayValue`,
      `${CALL}?.number`,
      `${CALL}!.numberFixed`,
      `const r = ${CALL}; r?.displayValue`,
      `const { number, displayValue } = ${CALL} ?? {}`,
      "const r = { value: 1 }; r.value",
      "const { value } = event.target",
      // Another binding with the same name as a result elsewhere.
      `const a = () => { const r = ${CALL}; return r?.number; }; const b = (r) => r.value`,
      `const value = ${CALL}?.number; value`,
      `${CALL}?.number.value`,
    ]
      .map(withImport)
      .concat(
        "import { convertToDecimalUnit } from 'backend.ai-ui'; convertToDecimalUnit(x, 'auto')?.value",
        "import { convertToBinaryUnit } from 'backend.ai-ui'; const f = (convertToBinaryUnit) => convertToBinaryUnit(1).value",
      ),
    invalid: [
      invalid(`${CALL}?.value`),
      invalid(`${CALL}['value']`),
      invalid(`${CALL}!.value`),
      invalid(`(${CALL} as { value: string }).value`),
      invalid(`(${CALL} ?? { value: '0g' }).value`),
      invalid(`const r = ${CALL}; r.value`),
      invalid(`const r = ${CALL}; const s = r; s?.value`),
      invalid(`let r; r = ${CALL}; r!.value`),
      invalid(`const r = flag ? ${CALL} : undefined; r?.value`),
      invalid(`const { value } = ${CALL}!`),
      invalid(`const { value: size } = ${CALL} ?? {}`),
      invalid(`const r = ${CALL}; const { value } = r as { value: string }`),
      invalid(`let value; ({ value } = ${CALL}!)`),
      {
        code: "import { convertToBinaryUnit as toSize } from 'backend.ai-ui'; toSize(x, 'g')?.value",
        errors: [{ messageId: "roundedValue" }],
      },
    ],
  },
);

describe("bai/no-rounded-size-value", () => {
  it.each([
    ["react", "src/components/WebUILink.tsx", [2]],
    ["packages/backend.ai-ui", "src/components/BAICard.tsx", undefined],
  ])("in %s/%s is %j", async (workspace, file, expected) => {
    const eslint = new ESLint({ cwd: resolve(root, workspace) });
    const config = await eslint.calculateConfigForFile(file);
    expect(config.rules["bai/no-rounded-size-value"]).toEqual(expected);
  });
});
