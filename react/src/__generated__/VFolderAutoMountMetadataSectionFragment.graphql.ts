/**
 * @generated SignedSource<<622374e5ab71689a09086e7804df9248>>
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
  readonly project: {
    readonly creator: {
      readonly email: string;
    } | null | undefined;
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
        },
        {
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

(node as any).hash = "c514a7706481a78302f557753373426e";

export default node;
