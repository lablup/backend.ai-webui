/**
 * @generated SignedSource<<17423853f708b7641c7e01ba58444ff9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type KernelState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARED" | "PREPARING" | "RUNNING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SessionStatusBadgeFragment$data = {
  readonly clusterSize: number;
  readonly desiredState: SessionDesiredState;
  readonly entityId: string;
  readonly id: string;
  readonly kernels: {
    readonly items: ReadonlyArray<{
      readonly fieldId: string;
      readonly state: KernelState;
    }>;
  };
  readonly state: SessionState;
  readonly " $fragmentType": "SessionStatusBadgeFragment";
};
export type SessionStatusBadgeFragment$key = {
  readonly " $data"?: SessionStatusBadgeFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionStatusBadgeFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SessionStatusBadgeFragment",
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
      "name": "entityId",
      "storageKey": null
    },
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "desiredState",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterSize",
      "storageKey": null
    },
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
            (v0/*: any*/)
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

(node as any).hash = "da6f36e2e14d1915fa333fceb5379199";

export default node;
