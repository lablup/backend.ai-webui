/**
 * @generated SignedSource<<c735c2b215ed6ee5d8e6e9906bdebd40>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type VFolderNodesV2AutoMountCellFragment$data = {
  readonly autoMounts: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly mountDestination: string;
      readonly mountPermission: VFolderMountPermission;
      readonly projectId: string | null | undefined;
      readonly subpath: string;
      readonly userId: string | null | undefined;
    }>;
  };
  readonly " $fragmentType": "VFolderNodesV2AutoMountCellFragment";
};
export type VFolderNodesV2AutoMountCellFragment$key = {
  readonly " $data"?: VFolderNodesV2AutoMountCellFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"VFolderNodesV2AutoMountCellFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "VFolderNodesV2AutoMountCellFragment",
  "selections": [
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 1
        }
      ],
      "concreteType": "VFolderAutoMountPage",
      "kind": "LinkedField",
      "name": "autoMounts",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "VFolderAutoMount",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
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
              "name": "projectId",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "userId",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "mountDestination",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "subpath",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "mountPermission",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "autoMounts(limit:1)"
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "9fe212744a96bf33043791d09e7c0d5a";

export default node;
