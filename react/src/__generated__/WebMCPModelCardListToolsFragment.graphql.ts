/**
 * @generated SignedSource<<98b71fae7a9e1d87688d005c83bf3b82>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type WebMCPModelCardListToolsFragment$data = ReadonlyArray<{
  readonly author: string | null | undefined;
  readonly createdAt: string;
  readonly entityId: string;
  readonly name: string;
  readonly task: string | null | undefined;
  readonly title: string | null | undefined;
  readonly updatedAt: string;
  readonly " $fragmentType": "WebMCPModelCardListToolsFragment";
}>;
export type WebMCPModelCardListToolsFragment$key = ReadonlyArray<{
  readonly " $data"?: WebMCPModelCardListToolsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"WebMCPModelCardListToolsFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "WebMCPModelCardListToolsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "title",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "task",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "author",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "updatedAt",
      "storageKey": null
    }
  ],
  "type": "ModelCard",
  "abstractKey": null
};

(node as any).hash = "ed49945534fac4604ef751db915cd360";

export default node;
