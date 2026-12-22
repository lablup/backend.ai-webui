/**
 * @generated SignedSource<<6a1bf05dc92227446f6ef43a46661d9e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type VFolderAutoMountMetadataSectionFragment$data = {
  readonly autoMounts: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly mountDestination: string;
      readonly mountPermission: VFolderMountPermission;
      readonly projectId: string | null | undefined;
      readonly subpath: string;
      readonly userId: string | null | undefined;
      readonly " $fragmentSpreads": FragmentRefs<"VFolderAutoMountSettingModalFragment">;
    }>;
  };
  readonly entityId: string;
  readonly name: string;
  readonly ownerUserEmail: string | null | undefined;
  readonly project: {
    readonly creatorId: string | null | undefined;
    readonly type: ProjectType;
  } | null | undefined;
  readonly projectId: string;
  readonly " $fragmentType": "VFolderAutoMountMetadataSectionFragment";
};
export type VFolderAutoMountMetadataSectionFragment$key = {
  readonly " $data"?: VFolderAutoMountMetadataSectionFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"VFolderAutoMountMetadataSectionFragment">;
};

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
  "name": "projectId",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "VFolderAutoMountMetadataSectionFragment",
  "selections": [
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ownerUserEmail",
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
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "creatorId",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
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
            (v0/*: any*/),
            (v1/*: any*/),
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
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "VFolderAutoMountSettingModalFragment"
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
})();

(node as any).hash = "cfa59632ccf653b2295099109a353a45";

export default node;
