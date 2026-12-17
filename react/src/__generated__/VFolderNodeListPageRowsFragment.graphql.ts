/**
 * @generated SignedSource<<41ebd4f207202c2d16277080b83a7d41>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type VFolderNodeListPageRowsFragment$data = {
  readonly items: ReadonlyArray<{
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly vfolderDesiredState: VFolderDesiredState | null | undefined;
    readonly vfolderState: VFolderState;
    readonly " $fragmentSpreads": FragmentRefs<"DeleteForeverVFolderModalV2Fragment" | "DeleteVFolderModalV2Fragment" | "RestoreVFolderModalV2Fragment" | "VFolderNodesV2Fragment" | "WebMCPVFolderListToolsFragment">;
  }>;
  readonly totalCount: number;
  readonly " $fragmentType": "VFolderNodeListPageRowsFragment";
};
export type VFolderNodeListPageRowsFragment$key = {
  readonly " $data"?: VFolderNodeListPageRowsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"VFolderNodeListPageRowsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "VFolderNodeListPageRowsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "VFolder",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "kind": "RequiredField",
          "field": {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          "action": "THROW"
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
          "alias": "vfolderState",
          "args": null,
          "kind": "ScalarField",
          "name": "state",
          "storageKey": null
        },
        {
          "alias": "vfolderDesiredState",
          "args": null,
          "kind": "ScalarField",
          "name": "desiredState",
          "storageKey": null
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "VFolderNodesV2Fragment"
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "WebMCPVFolderListToolsFragment"
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "DeleteVFolderModalV2Fragment"
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "DeleteForeverVFolderModalV2Fragment"
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "RestoreVFolderModalV2Fragment"
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalCount",
      "storageKey": null
    }
  ],
  "type": "VFolderPage",
  "abstractKey": null
};

(node as any).hash = "126cd852805df581c7d4460391cb6f45";

export default node;
