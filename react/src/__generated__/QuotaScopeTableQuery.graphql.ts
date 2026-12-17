/**
 * @generated SignedSource<<18c615925db241068c450dc7e648b975>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type QuotaScopeTableQuery$variables = {
  projectId: string;
  skipProject: boolean;
  skipUser: boolean;
  userId: string;
};
export type QuotaScopeTableQuery$data = {
  readonly project?: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly storagePolicy: {
      readonly entityId: string;
      readonly maxQuotaScopeSize: number | null | undefined;
      readonly maxVfolderCount: number | null | undefined;
      readonly name: string;
    } | null | undefined;
  } | null | undefined;
  readonly user?: {
    readonly email: string;
    readonly entityId: string;
    readonly id: string;
    readonly storagePolicy: {
      readonly entityId: string;
      readonly maxQuotaScopeSize: number | null | undefined;
      readonly maxVfolderCount: number | null | undefined;
      readonly name: string;
    } | null | undefined;
  } | null | undefined;
};
export type QuotaScopeTableQuery = {
  response: QuotaScopeTableQuery$data;
  variables: QuotaScopeTableQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipProject"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipUser"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userId"
},
v4 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "userId"
  }
],
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxQuotaScopeSize",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxVfolderCount",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "concreteType": "StoragePolicy",
  "kind": "LinkedField",
  "name": "storagePolicy",
  "plural": false,
  "selections": [
    (v6/*: any*/),
    (v8/*: any*/),
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "storageKey": null
},
v12 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v13 = {
  "alias": null,
  "args": null,
  "concreteType": "StoragePolicy",
  "kind": "LinkedField",
  "name": "storagePolicy",
  "plural": false,
  "selections": [
    (v6/*: any*/),
    (v8/*: any*/),
    (v9/*: any*/),
    (v10/*: any*/),
    (v5/*: any*/)
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "QuotaScopeTableQuery",
    "selections": [
      {
        "condition": "skipUser",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v4/*: any*/),
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "user",
            "plural": false,
            "selections": [
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v11/*: any*/)
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipProject",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v12/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              (v5/*: any*/),
              (v6/*: any*/),
              (v8/*: any*/),
              (v11/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v3/*: any*/),
      (v0/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "QuotaScopeTableQuery",
    "selections": [
      {
        "condition": "skipUser",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v4/*: any*/),
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "user",
            "plural": false,
            "selections": [
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v13/*: any*/)
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipProject",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v12/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              (v5/*: any*/),
              (v6/*: any*/),
              (v8/*: any*/),
              (v13/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "96f02157f561c0dadd6b32a5593c2b57",
    "id": null,
    "metadata": {},
    "name": "QuotaScopeTableQuery",
    "operationKind": "query",
    "text": "query QuotaScopeTableQuery(\n  $userId: UUID!\n  $projectId: UUID!\n  $skipUser: Boolean!\n  $skipProject: Boolean!\n) {\n  user(id: $userId) @skip(if: $skipUser) {\n    id\n    entityId\n    email\n    storagePolicy {\n      entityId\n      name\n      maxQuotaScopeSize\n      maxVfolderCount\n      id\n    }\n  }\n  project(id: $projectId) @skip(if: $skipProject) {\n    id\n    entityId\n    name\n    storagePolicy {\n      entityId\n      name\n      maxQuotaScopeSize\n      maxVfolderCount\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "720f0cfe320ff7918464a2196cef49e2";

export default node;
