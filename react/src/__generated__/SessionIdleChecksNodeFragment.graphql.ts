/**
 * @generated SignedSource<<5a3eaded6daf3b2da87ab58a57b43943>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IdleCheckPhase = "ACTIVE" | "EXCLUDED" | "IDLE" | "IDLE_EXPIRED" | "NOT_CHECKED" | "READY_TO_CHECK" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SessionIdleChecksNodeFragment$data = {
  readonly id: string;
  readonly idleChecks: {
    readonly items: ReadonlyArray<{
      readonly expireAt: string | null | undefined;
      readonly idleChecker: {
        readonly name: string;
        readonly type: string;
      } | null | undefined;
      readonly lastStatus: IdleCheckPhase;
    }>;
  };
  readonly " $fragmentType": "SessionIdleChecksNodeFragment";
};
export type SessionIdleChecksNodeFragment$key = {
  readonly " $data"?: SessionIdleChecksNodeFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionIdleChecksNodeFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SessionIdleChecksNodeFragment",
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
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 20
        }
      ],
      "concreteType": "SessionIdleCheckPage",
      "kind": "LinkedField",
      "name": "idleChecks",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "SessionIdleCheck",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "lastStatus",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "expireAt",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "IdleChecker",
              "kind": "LinkedField",
              "name": "idleChecker",
              "plural": false,
              "selections": [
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
                  "name": "type",
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "idleChecks(limit:20)"
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "74d6199b09005a332a986f5fc16ba12f";

export default node;
