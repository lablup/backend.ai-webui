/**
 * @generated SignedSource<<d6eba41ac48d34d9d92ea0a938cc27a5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GeneralDeploymentModalResourceGroupsQuery$variables = {
  projectId: string;
};
export type GeneralDeploymentModalResourceGroupsQuery$data = {
  readonly scopedResourceGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type GeneralDeploymentModalResourceGroupsQuery = {
  response: GeneralDeploymentModalResourceGroupsQuery$data;
  variables: GeneralDeploymentModalResourceGroupsQuery$variables;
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
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isActive": true
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 2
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "GeneralDeploymentModalResourceGroupsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v2/*: any*/)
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
    "name": "GeneralDeploymentModalResourceGroupsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v2/*: any*/),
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
    "cacheID": "c0bd9512d13f74476518f51fe046358b",
    "id": null,
    "metadata": {},
    "name": "GeneralDeploymentModalResourceGroupsQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalResourceGroupsQuery(\n  $projectId: UUID!\n) {\n  scopedResourceGroups(scope: {projectIds: [$projectId]}, filter: {isActive: true}, limit: 2) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "7e99ff8b78972ba1d7c39a0430a48aef";

export default node;
