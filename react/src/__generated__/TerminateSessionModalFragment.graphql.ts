/**
 * @generated SignedSource<<c9d11e232631eae8c42e97e16745dd98>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type TerminateSessionModalFragment$data = ReadonlyArray<{
  readonly entityId: string;
  readonly id: string;
  readonly kernels: {
    readonly items: ReadonlyArray<{
      readonly agent: {
        readonly entityId: string;
        readonly name: string;
      } | null | undefined;
      readonly containerId: string | null | undefined;
      readonly fieldId: string;
    }>;
  };
  readonly name: string;
  readonly " $fragmentType": "TerminateSessionModalFragment";
}>;
export type TerminateSessionModalFragment$key = ReadonlyArray<{
  readonly " $data"?: TerminateSessionModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"TerminateSessionModalFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "TerminateSessionModalFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    (v0/*: any*/),
    (v1/*: any*/),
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
              "kind": "ScalarField",
              "name": "containerId",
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
                (v0/*: any*/),
                (v1/*: any*/)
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
})();

(node as any).hash = "a2e40cb57f3bc6ee13131fc4c106efb7";

export default node;
