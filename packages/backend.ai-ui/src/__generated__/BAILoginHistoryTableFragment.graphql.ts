/**
 * @generated SignedSource<<7de452956239fedac00c7783052d2f03>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type LoginAttemptResult = "EVICTED" | "EXPIRED" | "FAILED_BLOCKED" | "FAILED_INVALID_CREDENTIALS" | "FAILED_PASSWORD_EXPIRED" | "FAILED_REJECTED_BY_CONFLICT" | "FAILED_REJECTED_BY_POLICY" | "FAILED_SESSION_ALREADY_EXISTS" | "FAILED_USER_INACTIVE" | "LOGOUT" | "REVOKED_BY_ADMIN" | "REVOKED_BY_USER" | "SUCCESS" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAILoginHistoryTableFragment$data = ReadonlyArray<{
  readonly clientIp: string | null | undefined;
  readonly createdAt: string;
  readonly domain: {
    readonly name: string;
  } | null | undefined;
  readonly failReason: string | null | undefined;
  readonly id: string;
  readonly result: LoginAttemptResult;
  readonly " $fragmentType": "BAILoginHistoryTableFragment";
}>;
export type BAILoginHistoryTableFragment$key = ReadonlyArray<{
  readonly " $data"?: BAILoginHistoryTableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAILoginHistoryTableFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAILoginHistoryTableFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "result",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Domain",
      "kind": "LinkedField",
      "name": "domain",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clientIp",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "failReason",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    }
  ],
  "type": "LoginHistory",
  "abstractKey": null
};

(node as any).hash = "6cd6ea70c86311669a346be294805240";

export default node;
