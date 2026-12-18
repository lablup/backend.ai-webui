import { ESLint } from "eslint";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The rule is shared by react/ and packages/backend.ai-ui/ through
// `eslint-config-bai`'s `react` array, so both configs must carry it.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ruleId = "bai/fragment-prop-name";

const react = new ESLint({ cwd: resolve(root, "react") });
const bui = new ESLint({ cwd: resolve(root, "packages/backend.ai-ui") });

const lintProps = async (
  body: string,
  file = "src/components/FrgmtProbe.tsx",
) => {
  const results = await react.lintText(body, { filePath: file });
  return results
    .flatMap((result) => result.messages)
    .filter((message) => message.ruleId === ruleId);
};

const props = (...lines: string[]) => lines.join("\n") + "\n";

describe("bai/fragment-prop-name", () => {
  it.each([
    [
      "a non-Query fragment ref named with the suffix",
      props(
        'import type { UserFragment$key } from "./__generated__/UserFragment.graphql";',
        "interface Props { userFrgmt: UserFragment$key }",
      ),
    ],
    [
      "a plural fragment ref, plural before the suffix",
      props(
        'import type { UsersFragment$key } from "./__generated__/UsersFragment.graphql";',
        "interface Props { usersFrgmt: UsersFragment$key | null | undefined }",
      ),
    ],
    [
      "queryRef for a fragment defined on Query in the file",
      props(
        'import { graphql } from "react-relay";',
        'import type { DashboardQuery$key } from "./__generated__/DashboardQuery.graphql";',
        "interface Props { queryRef: DashboardQuery$key }",
        "const query = graphql`query DashboardQuery { viewer { id } }`;",
        "const fragment = graphql`fragment DashboardQuery on Query { viewer { id } }`;",
      ),
    ],
    [
      "a prop whose type is not a Relay key",
      props("interface Props { user: { id: string } }"),
    ],
  ])("accepts %s", async (_label, body) => {
    expect(await lintProps(body)).toEqual([]);
  });

  it.each([
    [
      "a fragment ref without the suffix",
      props(
        'import type { UserFragment$key } from "./__generated__/UserFragment.graphql";',
        "interface Props { user: UserFragment$key }",
      ),
      "must end with `Frgmt`",
    ],
    [
      "a fragment ref spelled out in full",
      props(
        'import type { VFolderNodeFragment$key } from "./__generated__/VFolderNodeFragment.graphql";',
        "interface Props { vfolderNodeFragment: VFolderNodeFragment$key }",
      ),
      "must end with `Frgmt`",
    ],
    [
      "a plural ref with the suffix in the wrong place",
      props(
        'import type { SessionsFragment$key } from "./__generated__/SessionsFragment.graphql";',
        "interface Props { sessionFrgmts: SessionsFragment$key | null }",
      ),
      "must end with `Frgmt`",
    ],
    [
      "a fragment on Query not named queryRef",
      props(
        'import { graphql } from "react-relay";',
        'import type { PageQuery$key } from "./__generated__/PageQuery.graphql";',
        "interface Props { pageRef: PageQuery$key }",
        "const fragment = graphql`fragment PageQuery on Query { viewer { id } }`;",
      ),
      "must be named `queryRef`",
    ],
    [
      "queryRef for a fragment that is not on Query",
      props(
        'import { graphql } from "react-relay";',
        'import type { UserCardFragment$key } from "./__generated__/UserCardFragment.graphql";',
        "interface Props { queryRef: UserCardFragment$key }",
        "const fragment = graphql`fragment UserCardFragment on User { id }`;",
      ),
      "must end with `Frgmt`",
    ],
  ])("reports %s", async (_label, body, message) => {
    const messages = await lintProps(body);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.message).toContain(message);
  });

  it.each([
    ["react", react, "src/components/BAICard.tsx"],
    ["packages/backend.ai-ui", bui, "src/components/BAICard.tsx"],
  ])("is an error in %s", async (_workspace, eslint, file) => {
    const config = await eslint.calculateConfigForFile(file);
    // `calculateConfigForFile` normalizes "error" to its severity number.
    expect(config.rules?.[ruleId]?.[0]).toBe(2);
  });
});
