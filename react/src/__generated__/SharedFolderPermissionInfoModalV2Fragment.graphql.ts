/**
 * @generated SignedSource<<c4cb3910b6fd01e5ea5c00e14c675f6d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SharedFolderPermissionInfoModalV2Fragment$data = {
  readonly creator: {
    readonly email: string;
  } | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly project: {
    readonly creator: {
      readonly email: string;
    } | null | undefined;
    readonly type: ProjectType;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"VFolderPermissionCellV2Fragment">;
  readonly " $fragmentType": "SharedFolderPermissionInfoModalV2Fragment";
};
export type SharedFolderPermissionInfoModalV2Fragment$key = {
  readonly " $data"?: SharedFolderPermissionInfoModalV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SharedFolderPermissionInfoModalV2Fragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "concreteType": "User",
  "kind": "LinkedField",
  "name": "creator",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "email",
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SharedFolderPermissionInfoModalV2Fragment",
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
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "project",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "type",
          "storageKey": null
        },
        (v0/*: any*/)
      ],
      "storageKey": null
    },
    (v0/*: any*/),
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "VFolderPermissionCellV2Fragment"
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};
})();

(node as any).hash = "5cf2977bfa6b8f90f6dbd51d676c9b1e";

export default node;
