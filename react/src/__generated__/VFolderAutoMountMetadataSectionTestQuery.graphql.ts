/**
 * @generated SignedSource<<f0571f5be85f73756d5395f9c3ed699e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type VFolderAutoMountMetadataSectionTestQuery$variables = {
  vfolderId: string;
};
export type VFolderAutoMountMetadataSectionTestQuery$data = {
  readonly vfolder: {
    readonly " $fragmentSpreads": FragmentRefs<"VFolderAutoMountMetadataSectionFragment">;
  } | null | undefined;
};
export type VFolderAutoMountMetadataSectionTestQuery = {
  response: VFolderAutoMountMetadataSectionTestQuery$data;
  variables: VFolderAutoMountMetadataSectionTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "vfolderId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "vfolderId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v7 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v8 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "UUID"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "VFolderAutoMountMetadataSectionTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "VFolderAutoMountMetadataSectionFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "VFolderAutoMountMetadataSectionTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
            "storageKey": null
          },
          (v3/*: any*/),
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
                  },
                  (v4/*: any*/)
                ],
                "storageKey": null
              },
              (v4/*: any*/)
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
                  (v2/*: any*/),
                  (v3/*: any*/),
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
                  (v4/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "autoMounts(limit:1)"
          },
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "550edc083cda4101f3301452ef6c6bf9",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "vfolder": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "VFolder"
        },
        "vfolder.autoMounts": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "VFolderAutoMountPage"
        },
        "vfolder.autoMounts.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "VFolderAutoMount"
        },
        "vfolder.autoMounts.items.entityId": (v5/*: any*/),
        "vfolder.autoMounts.items.id": (v6/*: any*/),
        "vfolder.autoMounts.items.mountDestination": (v7/*: any*/),
        "vfolder.autoMounts.items.mountPermission": {
          "enumValues": [
            "NONE",
            "READ_ONLY",
            "READ_WRITE"
          ],
          "nullable": false,
          "plural": false,
          "type": "VFolderMountPermission"
        },
        "vfolder.autoMounts.items.projectId": (v8/*: any*/),
        "vfolder.autoMounts.items.subpath": (v7/*: any*/),
        "vfolder.autoMounts.items.userId": (v8/*: any*/),
        "vfolder.entityId": (v5/*: any*/),
        "vfolder.id": (v6/*: any*/),
        "vfolder.name": (v7/*: any*/),
        "vfolder.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "vfolder.project.creator": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "User"
        },
        "vfolder.project.creator.email": (v7/*: any*/),
        "vfolder.project.creator.id": (v6/*: any*/),
        "vfolder.project.creatorId": (v8/*: any*/),
        "vfolder.project.id": (v6/*: any*/),
        "vfolder.project.type": {
          "enumValues": [
            "GENERAL",
            "MODEL_STORE",
            "PERSONAL"
          ],
          "nullable": false,
          "plural": false,
          "type": "ProjectType"
        },
        "vfolder.projectId": (v5/*: any*/)
      }
    },
    "name": "VFolderAutoMountMetadataSectionTestQuery",
    "operationKind": "query",
    "text": "query VFolderAutoMountMetadataSectionTestQuery(\n  $vfolderId: UUID!\n) {\n  vfolder(id: $vfolderId) {\n    ...VFolderAutoMountMetadataSectionFragment\n    id\n  }\n}\n\nfragment VFolderAutoMountMetadataSectionFragment on VFolder {\n  entityId\n  name\n  projectId\n  project {\n    type\n    creatorId\n    creator {\n      email\n      id\n    }\n    id\n  }\n  autoMounts(limit: 1) {\n    items {\n      entityId\n      projectId\n      userId\n      mountDestination\n      subpath\n      mountPermission\n      ...VFolderAutoMountSettingModalFragment\n      id\n    }\n  }\n}\n\nfragment VFolderAutoMountSettingModalFragment on VFolderAutoMount {\n  entityId\n  mountDestination\n  subpath\n  mountPermission\n}\n"
  }
};
})();

(node as any).hash = "cccdd787f82ff63ba3fd845aa1779161";

export default node;
