/**
 * @generated SignedSource<<b39d892dbfad881da027dad1287df0b1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useAppTargetNamesOwnQuery$variables = {
  deploymentIds: ReadonlyArray<string>;
  deploymentLimit: number;
  sessionIds: ReadonlyArray<string>;
  sessionLimit: number;
  skipDeployments: boolean;
  skipSessions: boolean;
};
export type useAppTargetNamesOwnQuery$data = {
  readonly myDeployments?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
  readonly mySessions?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
};
export type useAppTargetNamesOwnQuery = {
  response: useAppTargetNamesOwnQuery$data;
  variables: useAppTargetNamesOwnQuery$variables;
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
  "name": "sessionIds"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sessionLimit"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipDeployments"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipSessions"
},
v6 = [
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
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = [
  (v7/*: any*/),
  (v8/*: any*/)
],
v10 = [
  {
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
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "sessionLimit"
  }
],
v11 = [
  (v7/*: any*/),
  (v8/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "id",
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
      (v5/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "useAppTargetNamesOwnQuery",
    "selections": [
      {
        "condition": "skipDeployments",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v6/*: any*/),
            "concreteType": "DeploymentPage",
            "kind": "LinkedField",
            "name": "myDeployments",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Deployment",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": (v9/*: any*/),
                "storageKey": null
              }
            ],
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
            "args": (v10/*: any*/),
            "concreteType": "SessionPage",
            "kind": "LinkedField",
            "name": "mySessions",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Session",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": (v9/*: any*/),
                "storageKey": null
              }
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
      (v0/*: any*/),
      (v1/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Operation",
    "name": "useAppTargetNamesOwnQuery",
    "selections": [
      {
        "condition": "skipDeployments",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v6/*: any*/),
            "concreteType": "DeploymentPage",
            "kind": "LinkedField",
            "name": "myDeployments",
            "plural": false,
            "selections": [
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
            "args": (v10/*: any*/),
            "concreteType": "SessionPage",
            "kind": "LinkedField",
            "name": "mySessions",
            "plural": false,
            "selections": [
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
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "2e85c71018714072eb0998d37cc0757b",
    "id": null,
    "metadata": {},
    "name": "useAppTargetNamesOwnQuery",
    "operationKind": "query",
    "text": "query useAppTargetNamesOwnQuery(\n  $deploymentIds: [UUID!]!\n  $deploymentLimit: Int!\n  $skipDeployments: Boolean!\n  $sessionIds: [UUID!]!\n  $sessionLimit: Int!\n  $skipSessions: Boolean!\n) {\n  myDeployments(filter: {entityId: {in: $deploymentIds}}, limit: $deploymentLimit) @skip(if: $skipDeployments) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  mySessions(filter: {entityId: {in: $sessionIds}}, limit: $sessionLimit) @skip(if: $skipSessions) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "51b1614fa72e8ae49daad10b0def58ec";

export default node;
