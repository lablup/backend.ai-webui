/**
 * @generated SignedSource<<01f398328adbee14ca52d88b57af5249>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type EditableVFolderNameV2TestQuery$variables = {
  vfolderId: string;
};
export type EditableVFolderNameV2TestQuery$data = {
  readonly vfolder: {
    readonly " $fragmentSpreads": FragmentRefs<"EditableVFolderNameV2Fragment">;
  } | null | undefined;
};
export type EditableVFolderNameV2TestQuery = {
  response: EditableVFolderNameV2TestQuery$data;
  variables: EditableVFolderNameV2TestQuery$variables;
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
  "name": "id",
  "storageKey": null
},
v3 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "EditableVFolderNameV2TestQuery",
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
            "name": "EditableVFolderNameV2Fragment"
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
    "name": "EditableVFolderNameV2TestQuery",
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
            "name": "entityId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "state",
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
            "name": "projectId",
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
              },
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "eac7d5797d34e37eb86677551b7b4ae4",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "vfolder": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "VFolder"
        },
        "vfolder.entityId": (v3/*: any*/),
        "vfolder.id": (v4/*: any*/),
        "vfolder.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        },
        "vfolder.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "vfolder.project.creatorId": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "UUID"
        },
        "vfolder.project.id": (v4/*: any*/),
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
        "vfolder.projectId": (v3/*: any*/),
        "vfolder.state": {
          "enumValues": [
            "CREATING",
            "READY",
            "FAILED",
            "DELETED",
            "PURGING"
          ],
          "nullable": false,
          "plural": false,
          "type": "VFolderState"
        }
      }
    },
    "name": "EditableVFolderNameV2TestQuery",
    "operationKind": "query",
    "text": "query EditableVFolderNameV2TestQuery(\n  $vfolderId: UUID!\n) {\n  vfolder(id: $vfolderId) {\n    ...EditableVFolderNameV2Fragment\n    id\n  }\n}\n\nfragment EditableVFolderNameV2Fragment on VFolder {\n  id\n  entityId\n  state\n  name\n  projectId\n  project {\n    type\n    creatorId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "718b69778cbfc90da7f20f5c6be14a8c";

export default node;
