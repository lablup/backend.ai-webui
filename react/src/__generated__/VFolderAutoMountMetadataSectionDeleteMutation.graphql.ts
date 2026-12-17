/**
 * @generated SignedSource<<adb5d0999166d829fee8cdebf279b0db>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type VFolderAutoMountMetadataSectionDeleteMutation$variables = {
  id: string;
};
export type VFolderAutoMountMetadataSectionDeleteMutation$data = {
  readonly deleteVFolderAutoMount: {
    readonly id: string;
    readonly vfolder: {
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"VFolderNodesV2AutoMountCellFragment">;
    } | null | undefined;
  };
};
export type VFolderAutoMountMetadataSectionDeleteMutation = {
  response: VFolderAutoMountMetadataSectionDeleteMutation$data;
  variables: VFolderAutoMountMetadataSectionDeleteMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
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
    "name": "VFolderAutoMountMetadataSectionDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolderAutoMount",
        "kind": "LinkedField",
        "name": "deleteVFolderAutoMount",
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
    "name": "VFolderAutoMountMetadataSectionDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolderAutoMount",
        "kind": "LinkedField",
        "name": "deleteVFolderAutoMount",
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
    "cacheID": "2c7a8938075921fb4625720b2815f574",
    "id": null,
    "metadata": {},
    "name": "VFolderAutoMountMetadataSectionDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation VFolderAutoMountMetadataSectionDeleteMutation(\n  $id: UUID!\n) {\n  deleteVFolderAutoMount(id: $id) {\n    id\n    vfolder {\n      id\n      ...VFolderNodesV2AutoMountCellFragment\n    }\n  }\n}\n\nfragment VFolderNodesV2AutoMountCellFragment on VFolder {\n  autoMounts(limit: 1) {\n    items {\n      id\n      entityId\n      projectId\n      userId\n      mountDestination\n      subpath\n      mountPermission\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f18cdac8e00be376263000632607f557";

export default node;
