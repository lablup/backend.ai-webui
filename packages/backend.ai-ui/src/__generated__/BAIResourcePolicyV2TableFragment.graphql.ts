/**
 * @generated SignedSource<<f0f84cd5788b365b7c7d9607fb41a90a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DefaultForUnspecified = "LIMITED" | "UNLIMITED" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIResourcePolicyV2TableFragment$data = ReadonlyArray<{
  readonly allowSudo: boolean | null | undefined;
  readonly containerUidMax: number | null | undefined;
  readonly containerUidMin: number | null | undefined;
  readonly createdAt: string;
  readonly defaultForUnspecified: DefaultForUnspecified;
  readonly entityId: string;
  readonly id: string;
  readonly maxConcurrentLogins: number | null | undefined;
  readonly maxConcurrentSessions: number | null | undefined;
  readonly maxConcurrentSftpSessions: number | null | undefined;
  readonly maxContainersPerSession: number | null | undefined;
  readonly maxCustomizedImageCount: number | null | undefined;
  readonly maxNetworkCount: number | null | undefined;
  readonly maxPendingSessionCount: number | null | undefined;
  readonly maxPendingSessionResourceSlots: ReadonlyArray<{
    readonly quantity: string | null | undefined;
    readonly slotName: string;
  }> | null | undefined;
  readonly maxSessionCountPerModelSession: number | null | undefined;
  readonly maxTier: number | null | undefined;
  readonly name: string;
  readonly totalResourceSlots: ReadonlyArray<{
    readonly quantity: string | null | undefined;
    readonly slotName: string;
  }>;
  readonly " $fragmentType": "BAIResourcePolicyV2TableFragment";
}>;
export type BAIResourcePolicyV2TableFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIResourcePolicyV2TableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIResourcePolicyV2TableFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "slotName",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "quantity",
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIResourcePolicyV2TableFragment",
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
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "defaultForUnspecified",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceLimit",
      "kind": "LinkedField",
      "name": "totalResourceSlots",
      "plural": true,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceLimit",
      "kind": "LinkedField",
      "name": "maxPendingSessionResourceSlots",
      "plural": true,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxConcurrentSessions",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxConcurrentSftpSessions",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxContainersPerSession",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxPendingSessionCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxTier",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "allowSudo",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "containerUidMin",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "containerUidMax",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxSessionCountPerModelSession",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxCustomizedImageCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxConcurrentLogins",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxNetworkCount",
      "storageKey": null
    }
  ],
  "type": "ResourcePolicy",
  "abstractKey": null
};
})();

(node as any).hash = "0be7a46bf1a620d4d32ae9f99c519c54";

export default node;
