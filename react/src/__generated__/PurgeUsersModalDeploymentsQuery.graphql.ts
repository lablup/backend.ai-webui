/**
 * @generated SignedSource<<4af0a3270a8a85eeb0c3f6ebd3bf164e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PurgeUsersModalDeploymentsQuery$variables = {
  userIds: ReadonlyArray<string>;
};
export type PurgeUsersModalDeploymentsQuery$data = {
  readonly adminDeployments: {
    readonly count: number;
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly createdUserId: string;
      };
    }>;
  } | null | undefined;
};
export type PurgeUsersModalDeploymentsQuery = {
  response: PurgeUsersModalDeploymentsQuery$data;
  variables: PurgeUsersModalDeploymentsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "userIds"
  }
],
v1 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "userIds"
          }
        ],
        "kind": "ObjectValue",
        "name": "createdUserId"
      },
      {
        "kind": "Literal",
        "name": "status",
        "value": {
          "notEquals": "STOPPED"
        }
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  },
  {
    "kind": "Literal",
    "name": "offset",
    "value": 0
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "count",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdUserId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "PurgeUsersModalDeploymentsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeploymentConnection",
        "kind": "LinkedField",
        "name": "adminDeployments",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelDeploymentEdge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelDeployment",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": [
                  (v3/*: any*/)
                ],
                "storageKey": null
              }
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "PurgeUsersModalDeploymentsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeploymentConnection",
        "kind": "LinkedField",
        "name": "adminDeployments",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelDeploymentEdge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelDeployment",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": [
                  (v3/*: any*/),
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
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "7d70ef2c832734a26195b6eb6862d2da",
    "id": null,
    "metadata": {},
    "name": "PurgeUsersModalDeploymentsQuery",
    "operationKind": "query",
    "text": "query PurgeUsersModalDeploymentsQuery(\n  $userIds: [UUID!]!\n) {\n  adminDeployments(filter: {createdUserId: {in: $userIds}, status: {notEquals: STOPPED}}, limit: 100, offset: 0) {\n    count\n    edges {\n      node {\n        createdUserId\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9f6f2b9c50d3683306788d9795753771";

export default node;
