/**
 * @generated SignedSource<<acc6f2a32701c04e1c70acec9cc66dec>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAISessionAgentIdsFragment$data = {
  readonly kernels: {
    readonly items: ReadonlyArray<{
      readonly agent: {
        readonly entityId: string;
        readonly name: string;
      } | null | undefined;
      readonly fieldId: string;
    }>;
  };
  readonly " $fragmentType": "BAISessionAgentIdsFragment";
};
export type BAISessionAgentIdsFragment$key = {
  readonly " $data"?: BAISessionAgentIdsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAISessionAgentIdsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAISessionAgentIdsFragment",
  "selections": [
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 100
        }
      ],
      "concreteType": "KernelPage",
      "kind": "LinkedField",
      "name": "kernels",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "Kernel",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "fieldId",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Agent",
              "kind": "LinkedField",
              "name": "agent",
              "plural": false,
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
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "kernels(limit:100)"
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "c4747ad37f747c651e526873d3b4a70b";

export default node;
