/**
 * @generated SignedSource<<3fd85265366042ab0a8cf58e3ea0e01a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppAddressOverviewQuery$variables = {
  entityId: string;
  isDeployment: boolean;
};
export type AppAddressOverviewQuery$data = {
  readonly deployment?: {
    readonly name: string;
  } | null | undefined;
  readonly session?: {
    readonly name: string;
  } | null | undefined;
};
export type AppAddressOverviewQuery = {
  response: AppAddressOverviewQuery$data;
  variables: AppAddressOverviewQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "entityId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "isDeployment"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "entityId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v3 = [
  (v2/*: any*/)
],
v4 = [
  (v2/*: any*/),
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressOverviewQuery",
    "selections": [
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v1/*: any*/),
              "concreteType": "Deployment",
              "kind": "LinkedField",
              "name": "deployment",
              "plural": false,
              "selections": (v3/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v1/*: any*/),
              "concreteType": "Session",
              "kind": "LinkedField",
              "name": "session",
              "plural": false,
              "selections": (v3/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressOverviewQuery",
    "selections": [
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Deployment",
            "kind": "LinkedField",
            "name": "deployment",
            "plural": false,
            "selections": (v4/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "session",
            "plural": false,
            "selections": (v4/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "9ad7ec5d4b0cb59fdd7f5398f1727fb2",
    "id": null,
    "metadata": {},
    "name": "AppAddressOverviewQuery",
    "operationKind": "query",
    "text": "query AppAddressOverviewQuery(\n  $entityId: UUID!\n  $isDeployment: Boolean!\n) {\n  deployment(id: $entityId) @include(if: $isDeployment) {\n    name\n    id\n  }\n  session(id: $entityId) @skip(if: $isDeployment) {\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "992f4db5610f75bf096040376d917718";

export default node;
