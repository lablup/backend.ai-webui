/**
 * @generated SignedSource<<c0a24d206d31ea8d0abec85c475b7c96>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  roleIds?: ReadonlyArray<string> | null | undefined;
};
export type UNSAFELazyUserEmailViewQuery$variables = {
  scope: UserScope;
  uuid: string;
};
export type UNSAFELazyUserEmailViewQuery$data = {
  readonly scopedUsers: {
    readonly items: ReadonlyArray<{
      readonly email: string;
      readonly id: string;
    }>;
  };
};
export type UNSAFELazyUserEmailViewQuery = {
  response: UNSAFELazyUserEmailViewQuery$data;
  variables: UNSAFELazyUserEmailViewQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "scope"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "uuid"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "equals",
                "variableName": "uuid"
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
        "kind": "Literal",
        "name": "limit",
        "value": 1
      },
      {
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "email": "ASC"
          }
        ]
      },
      {
        "kind": "Variable",
        "name": "scope",
        "variableName": "scope"
      }
    ],
    "concreteType": "UserPage",
    "kind": "LinkedField",
    "name": "scopedUsers",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "email",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "UNSAFELazyUserEmailViewQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UNSAFELazyUserEmailViewQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "5974034174fd41836900f09f5a00e0c6",
    "id": null,
    "metadata": {},
    "name": "UNSAFELazyUserEmailViewQuery",
    "operationKind": "query",
    "text": "query UNSAFELazyUserEmailViewQuery(\n  $scope: UserScope!\n  $uuid: UUID!\n) {\n  scopedUsers(orderBy: [{email: ASC}], scope: $scope, filter: {entityId: {equals: $uuid}}, limit: 1) {\n    items {\n      id\n      email\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6802b2b38bd95bc0f172c0fd5c36f535";

export default node;
