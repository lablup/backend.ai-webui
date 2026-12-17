/**
 * @generated SignedSource<<6ba92a2deb4920520d12944a2d309990>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type FoldersPanelProjectQuery$variables = {
  projectId: string;
};
export type FoldersPanelProjectQuery$data = {
  readonly project: Result<{
    readonly storagePolicy: {
      readonly maxVfolderCount: number | null | undefined;
    } | null | undefined;
  } | null | undefined, unknown>;
  readonly ready: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly trash: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type FoldersPanelProjectQuery = {
  response: FoldersPanelProjectQuery$data;
  variables: FoldersPanelProjectQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  }
],
v1 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v2 = {
  "fields": [
    {
      "items": [
        {
          "kind": "Variable",
          "name": "projectIds.0",
          "variableName": "projectId"
        }
      ],
      "kind": "ListValue",
      "name": "projectIds"
    }
  ],
  "kind": "ObjectValue",
  "name": "scope"
},
v3 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v4 = {
  "alias": "ready",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "READY"
        }
      }
    },
    (v1/*: any*/),
    (v2/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v3/*: any*/),
  "storageKey": null
},
v5 = {
  "alias": "trash",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "DELETED"
        }
      }
    },
    (v1/*: any*/),
    (v2/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v3/*: any*/),
  "storageKey": null
},
v6 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxVfolderCount",
  "storageKey": null
},
v8 = {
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
    "name": "FoldersPanelProjectQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v4/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v5/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v6/*: any*/),
          "concreteType": "Project",
          "kind": "LinkedField",
          "name": "project",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "StoragePolicy",
              "kind": "LinkedField",
              "name": "storagePolicy",
              "plural": false,
              "selections": [
                (v7/*: any*/)
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FoldersPanelProjectQuery",
    "selections": [
      (v4/*: any*/),
      (v5/*: any*/),
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "storagePolicy",
            "plural": false,
            "selections": [
              (v7/*: any*/),
              (v8/*: any*/)
            ],
            "storageKey": null
          },
          (v8/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "1cb25f9fffa609ab6925a1b5aabce675",
    "id": null,
    "metadata": {},
    "name": "FoldersPanelProjectQuery",
    "operationKind": "query",
    "text": "query FoldersPanelProjectQuery(\n  $projectId: UUID!\n) {\n  ready: scopedVFolders(scope: {projectIds: [$projectId]}, filter: {state: {equals: READY}}, limit: 1) {\n    totalCount\n  }\n  trash: scopedVFolders(scope: {projectIds: [$projectId]}, filter: {state: {equals: DELETED}}, limit: 1) {\n    totalCount\n  }\n  project(id: $projectId) {\n    storagePolicy {\n      maxVfolderCount\n      id\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "00b8743eaba052b94673a863e5beccdf";

export default node;
