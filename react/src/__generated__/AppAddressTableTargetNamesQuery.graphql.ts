/**
 * @generated SignedSource<<1f19f115e250992df62a81b16985f786>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type AppAddressTableTargetNamesQuery$variables = {
  deploymentIds: ReadonlyArray<string>;
  deploymentLimit: number;
  projectId: string;
  sessionIds: ReadonlyArray<string>;
  sessionLimit: number;
  skipDeployments: boolean;
  skipSessions: boolean;
};
export type AppAddressTableTargetNamesQuery$data = {
  readonly myDeployments?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  }, unknown>;
  readonly mySessions?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  }, unknown>;
  readonly project?: Result<{
    readonly deployments: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly name: string;
      }>;
    };
  } | null | undefined, unknown>;
  readonly scopedSessions?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  }, unknown>;
};
export type AppAddressTableTargetNamesQuery = {
  response: AppAddressTableTargetNamesQuery$data;
  variables: AppAddressTableTargetNamesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "deploymentIds"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "deploymentLimit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sessionIds"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sessionLimit"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipDeployments"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipSessions"
},
v7 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v8 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "deploymentIds"
          }
        ],
        "kind": "ObjectValue",
        "name": "entityId"
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "deploymentLimit"
  }
],
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v11 = [
  (v9/*: any*/),
  (v10/*: any*/)
],
v12 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Deployment",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v11/*: any*/),
    "storageKey": null
  }
],
v13 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "in",
          "variableName": "sessionIds"
        }
      ],
      "kind": "ObjectValue",
      "name": "entityId"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v14 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "sessionLimit"
},
v15 = [
  (v13/*: any*/),
  (v14/*: any*/),
  {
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
  }
],
v16 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v11/*: any*/),
    "storageKey": null
  }
],
v17 = [
  (v13/*: any*/),
  (v14/*: any*/)
],
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v19 = [
  (v9/*: any*/),
  (v10/*: any*/),
  (v18/*: any*/)
],
v20 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Deployment",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v19/*: any*/),
    "storageKey": null
  }
],
v21 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v19/*: any*/),
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressTableTargetNamesQuery",
    "selections": [
      {
        "condition": "skipDeployments",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v7/*: any*/),
              "concreteType": "Project",
              "kind": "LinkedField",
              "name": "project",
              "plural": false,
              "selections": [
                {
                  "alias": null,
                  "args": (v8/*: any*/),
                  "concreteType": "DeploymentPage",
                  "kind": "LinkedField",
                  "name": "deployments",
                  "plural": false,
                  "selections": (v12/*: any*/),
                  "storageKey": null
                }
              ],
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v8/*: any*/),
              "concreteType": "DeploymentPage",
              "kind": "LinkedField",
              "name": "myDeployments",
              "plural": false,
              "selections": (v12/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "skipSessions",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v15/*: any*/),
              "concreteType": "SessionPage",
              "kind": "LinkedField",
              "name": "scopedSessions",
              "plural": false,
              "selections": (v16/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v17/*: any*/),
              "concreteType": "SessionPage",
              "kind": "LinkedField",
              "name": "mySessions",
              "plural": false,
              "selections": (v16/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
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
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v5/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Operation",
    "name": "AppAddressTableTargetNamesQuery",
    "selections": [
      {
        "condition": "skipDeployments",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v7/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v8/*: any*/),
                "concreteType": "DeploymentPage",
                "kind": "LinkedField",
                "name": "deployments",
                "plural": false,
                "selections": (v20/*: any*/),
                "storageKey": null
              },
              (v18/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v8/*: any*/),
            "concreteType": "DeploymentPage",
            "kind": "LinkedField",
            "name": "myDeployments",
            "plural": false,
            "selections": (v20/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipSessions",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v15/*: any*/),
            "concreteType": "SessionPage",
            "kind": "LinkedField",
            "name": "scopedSessions",
            "plural": false,
            "selections": (v21/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v17/*: any*/),
            "concreteType": "SessionPage",
            "kind": "LinkedField",
            "name": "mySessions",
            "plural": false,
            "selections": (v21/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "5484cfb413db4ac1733d6988a813c899",
    "id": null,
    "metadata": {},
    "name": "AppAddressTableTargetNamesQuery",
    "operationKind": "query",
    "text": "query AppAddressTableTargetNamesQuery(\n  $projectId: UUID!\n  $deploymentIds: [UUID!]!\n  $deploymentLimit: Int!\n  $skipDeployments: Boolean!\n  $sessionIds: [UUID!]!\n  $sessionLimit: Int!\n  $skipSessions: Boolean!\n) {\n  project(id: $projectId) @skip(if: $skipDeployments) {\n    deployments(filter: {entityId: {in: $deploymentIds}}, limit: $deploymentLimit) {\n      items {\n        entityId\n        name\n        id\n      }\n    }\n    id\n  }\n  myDeployments(filter: {entityId: {in: $deploymentIds}}, limit: $deploymentLimit) @skip(if: $skipDeployments) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  scopedSessions(scope: {projectIds: [$projectId]}, filter: {entityId: {in: $sessionIds}}, limit: $sessionLimit) @skip(if: $skipSessions) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  mySessions(filter: {entityId: {in: $sessionIds}}, limit: $sessionLimit) @skip(if: $skipSessions) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0c3242e73bddcf2f4c367e385bb5b6b3";

export default node;
