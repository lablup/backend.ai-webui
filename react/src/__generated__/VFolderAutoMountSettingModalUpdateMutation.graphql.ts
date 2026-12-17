/**
 * @generated SignedSource<<aa9ad360c8ac9f74d7b80c2a2a0b3875>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type UpdateVFolderAutoMountInput = {
  mountDestination?: string | null | undefined;
  mountPermission?: VFolderMountPermission | null | undefined;
  subpath?: string | null | undefined;
};
export type VFolderAutoMountSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateVFolderAutoMountInput;
};
export type VFolderAutoMountSettingModalUpdateMutation$data = {
  readonly updateVFolderAutoMount: {
    readonly id: string;
    readonly vfolder: {
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"VFolderNodesV2AutoMountCellFragment">;
    } | null | undefined;
    readonly " $fragmentSpreads": FragmentRefs<"VFolderAutoMountSettingModalFragment">;
  };
};
export type VFolderAutoMountSettingModalUpdateMutation = {
  response: VFolderAutoMountSettingModalUpdateMutation$data;
  variables: VFolderAutoMountSettingModalUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  },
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
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "subpath",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountPermission",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "VFolderAutoMountSettingModalUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolderAutoMount",
        "kind": "LinkedField",
        "name": "updateVFolderAutoMount",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "VFolderAutoMountSettingModalFragment"
          },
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
    "name": "VFolderAutoMountSettingModalUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolderAutoMount",
        "kind": "LinkedField",
        "name": "updateVFolderAutoMount",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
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
                      (v3/*: any*/),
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
                      (v4/*: any*/),
                      (v5/*: any*/),
                      (v6/*: any*/)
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
    "cacheID": "3d044a73f4801d1a8ccf939e5c16cc2b",
    "id": null,
    "metadata": {},
    "name": "VFolderAutoMountSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation VFolderAutoMountSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateVFolderAutoMountInput!\n) {\n  updateVFolderAutoMount(id: $id, input: $input) {\n    id\n    ...VFolderAutoMountSettingModalFragment\n    vfolder {\n      id\n      ...VFolderNodesV2AutoMountCellFragment\n    }\n  }\n}\n\nfragment VFolderAutoMountSettingModalFragment on VFolderAutoMount {\n  entityId\n  mountDestination\n  subpath\n  mountPermission\n}\n\nfragment VFolderNodesV2AutoMountCellFragment on VFolder {\n  autoMounts(limit: 1) {\n    items {\n      id\n      entityId\n      projectId\n      userId\n      mountDestination\n      subpath\n      mountPermission\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6a2a777036ec61136f7147b61e6a8187";

export default node;
