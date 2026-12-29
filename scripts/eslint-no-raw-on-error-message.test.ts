import { ESLint, RuleTester } from "eslint";
import { noRawOnErrorMessageRule } from "eslint-config-bai";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const onError = (body: string, parameter = "error") =>
  `commit({ onError: (${parameter}) => { ${body} } })`;
const invalid = (code: string) => ({
  code,
  errors: [{ messageId: "rawMessage" }],
});

new RuleTester({ languageOptions: { parser: tseslint.parser } }).run(
  "no-raw-on-error-message",
  noRawOnErrorMessageRule,
  {
    valid: [
      onError("message.error(getErrorMessage(error))"),
      onError("message.error(getErrorMessage(error, t('a')))"),
      "commit({ onCompleted: (_, errors) => message.error(errors[0].message) })",
      "commit({ onCompleted: (_, errors) => errors.map((e) => message.error(e.message)) })",
      onError(
        "if (error.message.includes('unique')) message.error(t('a')); else message.error(getErrorMessage(error))",
      ),
      onError("message.error(error.message.includes('a') ? t('a') : t('b'))"),
      onError("message.error(error.message && t('a'))"),
      onError("logger.error(error.message)"),
      onError("message.success(error.message)"),
      onError("message.error(other.message)"),
      onError("const other = getOther(); message.error(other?.message)"),
      onError("rows.map((error) => message.error(error.message))"),
      onError("message.error(t('a', { name: row.message }))"),
      "try { run() } catch (error) { message.error(error.message) }",
      "commit().catch((error) => message.error(error.message))",
      "commit({ onSuccess: (error) => message.error(error.message) })",
      "commit({ onError: (_, error) => message.error(error.message) })",
      "const show = (error) => message.error(error.message); commit().catch(show)",
      "const onError = (error) => message.error(error.message); run(onError)",
      "const show = (error) => message.error(error.message); commit({ onError: (e) => log(e) })",
    ],
    invalid: [
      invalid("commit({ onError: (error) => message.error(error.message) })"),
      invalid("commit({ onError: (e) => message.error(e?.message) })"),
      invalid(
        "commit({ onError: function (err) { message.error(err.message) } })",
      ),
      invalid("commit({ onError(err) { message.error(err.message) } })"),
      invalid("commit({ 'onError': (err) => message.error(err['message']) })"),
      invalid(
        "const onError = (error) => message.error(error.message); commit({ onError })",
      ),
      invalid(
        "const show = (error) => message.error(error.message); commit({ onError: show })",
      ),
      invalid(
        "function show(error) { message.error(error.message) } commit({ onError: show })",
      ),
      invalid(onError("message.error(error.message || t('a'))")),
      invalid(onError("message.error(error?.message ?? t('a'))")),
      invalid(onError("message.error(flag ? error.message : t('a'))")),
      invalid(onError("message.error(`${t('a')}: ${error.message}`)")),
      invalid(onError("message.error('a: ' + error.message)")),
      invalid(onError("message.error((error as Error).message)")),
      invalid(onError("message.error(error!.message as string)")),
      invalid(onError("message.error({ content: error.message, key: 'a' })")),
      invalid(onError("message.error(t('a', { error: error.message }))")),
      invalid(onError("app.message.error(error.message)")),
      invalid(onError("setTimeout(() => message.error(error.message))")),
      invalid(onError("const text = error.message; message.error(text)")),
      invalid(onError("const { message: m } = error; message.error(m)")),
      invalid("commit({ onError: ({ message: m }) => message.error(m) })"),
      invalid("commit({ onError: ({ message: m = '' }) => message.error(m) })"),
      invalid(
        "commit({ onError: (error: Error = fallback) => message.error(error.message) })",
      ),
    ],
  },
);

describe("bai/no-raw-on-error-message", () => {
  it.each([
    ["react", "src/components/WebUILink.tsx"],
    ["packages/backend.ai-ui", "src/components/BAICard.tsx"],
  ])("fails a raw message in %s", async (workspace, file) => {
    const eslint = new ESLint({ cwd: resolve(root, workspace) });
    const config = await eslint.calculateConfigForFile(file);
    expect(config.rules["bai/no-raw-on-error-message"]).toEqual([2]);
  });
});
