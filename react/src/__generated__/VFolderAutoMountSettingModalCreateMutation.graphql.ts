/**
 * @generated SignedSource<<0136161485c06c194bd1c00e6dd14825>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type CreateVFolderAutoMountInput = {
  mountDestination: string;
  mountPermission: VFolderMountPermission;
  projectId?: string | null | undefined;
  subpath?: string | null | undefined;
  userId?: string | null | undefined;
  vfolderId: string;
};
export type VFolderAutoMountSettingModalCreateMutation$variables = {
  input: CreateVFolderAutoMountInput;
};
export type VFolderAutoMountSettingModalCreateMutation$data = {
  readonly createVFolderAutoMount: {
    readonly id: string;
    readonly vfolder: {
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"VFolderNodesV2AutoMountCellFragment">;
    } | null | undefined;
  };
};
export type VFolderAutoMountSettingModalCreateMutation = {
  response: VFolderAutoMountSettingModalCreateMutation$data;
  variables: VFolderAutoMountSettingModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "VFolderAutoMountSettingModalCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolderAutoMount",
        "kind": "LinkedField",
        "name": "createVFolderAutoMount",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "VFolder",
            "kind": "LinkedField",
            "name": "vfolder",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "VFolderNodesV2AutoMountCellFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "VFolderAutoMountSettingModalCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolderAutoMount",
        "kind": "LinkedField",
        "name": "createVFolderAutoMount",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "VFolder",
            "kind": "LinkedField",
            "name": "vfolder",
            "plural": false,
            "selections": [
              (v2/*: any*/),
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
                      (v2/*: any*/),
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
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "91b445e32d48b3b0c3229439c10097cc",
    "id": null,
    "metadata": {},
    "name": "VFolderAutoMountSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation VFolderAutoMountSettingModalCreateMutation(\n  $input: CreateVFolderAutoMountInput!\n) {\n  createVFolderAutoMount(input: $input) {\n    id\n    vfolder {\n      id\n      ...VFolderNodesV2AutoMountCellFragment\n    }\n  }\n}\n\nfragment VFolderNodesV2AutoMountCellFragment on VFolder {\n  autoMounts(limit: 1) {\n    items {\n      id\n      entityId\n      projectId\n      userId\n      mountDestination\n      subpath\n      mountPermission\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3eb3cc730b08b4e427ae98d7ce7dfe1d";

export default node;
