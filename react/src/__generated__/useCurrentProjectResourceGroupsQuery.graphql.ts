/**
 * @generated SignedSource<<fca84c8eaddbb6495e5a92f77a3e0ae7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useCurrentProjectResourceGroupsQuery$variables = {
  projectId: string;
};
export type useCurrentProjectResourceGroupsQuery$data = {
  readonly scopedResourceGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type useCurrentProjectResourceGroupsQuery = {
  response: useCurrentProjectResourceGroupsQuery$data;
  variables: useCurrentProjectResourceGroupsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  }
],
v1 = [
  {
    "kind": "ClientExtension",
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "kind": "Literal",
            "name": "filter",
            "value": {
              "isActive": true
            }
          },
          {
            "kind": "Literal",
            "name": "limit",
            "value": 100
          },
          {
            "kind": "Literal",
            "name": "orderBy",
            "value": [
              {
                "name": "ASC"
              }
            ]
          },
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
        "concreteType": "ResourceGroupPage",
        "kind": "LinkedField",
        "name": "scopedResourceGroups",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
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
                "name": "entityId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "name",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useCurrentProjectResourceGroupsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useCurrentProjectResourceGroupsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "2065fc4f5a2d238d0c4d00c4881f17ae",
    "id": null,
    "metadata": {},
    "name": "useCurrentProjectResourceGroupsQuery",
    "operationKind": "query",
    "text": null
  }
};
})();

(node as any).hash = "b418ca3b2727108e1bb0a10d0e7db32e";

export default node;
