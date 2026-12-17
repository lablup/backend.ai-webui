/**
 * @generated SignedSource<<9e247705021a23927a0d2e2752e63502>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SharedFolderPermissionInfoModalV2ProjectSharesQuery$variables = {
  folderId: string;
  projectIds: ReadonlyArray<string>;
};
export type SharedFolderPermissionInfoModalV2ProjectSharesQuery$data = {
  readonly scopedEntityShares: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly targetEntityType: string;
    }>;
  };
};
export type SharedFolderPermissionInfoModalV2ProjectSharesQuery = {
  response: SharedFolderPermissionInfoModalV2ProjectSharesQuery$data;
  variables: SharedFolderPermissionInfoModalV2ProjectSharesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "folderId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectIds"
},
v2 = [
  {
    "fields": [
      {
        "kind": "Literal",
        "name": "status",
        "value": {
          "equals": "ACCEPTED"
        }
      },
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "equals",
            "variableName": "folderId"
          }
        ],
        "kind": "ObjectValue",
        "name": "targetEntityId"
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  },
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "recipientProjectIds",
        "variableName": "projectIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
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
  "name": "targetEntityType",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "SharedFolderPermissionInfoModalV2ProjectSharesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "EntitySharePage",
        "kind": "LinkedField",
        "name": "scopedEntityShares",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "EntityShare",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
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
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "SharedFolderPermissionInfoModalV2ProjectSharesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "EntitySharePage",
        "kind": "LinkedField",
        "name": "scopedEntityShares",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "EntityShare",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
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
    "cacheID": "cffbc119b068aab731b71d3689f08410",
    "id": null,
    "metadata": {},
    "name": "SharedFolderPermissionInfoModalV2ProjectSharesQuery",
    "operationKind": "query",
    "text": "query SharedFolderPermissionInfoModalV2ProjectSharesQuery(\n  $projectIds: [UUID!]!\n  $folderId: UUID!\n) {\n  scopedEntityShares(scope: {recipientProjectIds: $projectIds}, filter: {targetEntityId: {equals: $folderId}, status: {equals: ACCEPTED}}, limit: 1) {\n    items {\n      entityId\n      targetEntityType\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "21b68e292c1470599ed50dc559584f53";

export default node;
