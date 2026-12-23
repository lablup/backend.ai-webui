/**
 * @generated SignedSource<<977c65ebda531d6a7bf917ebc5f68ccb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentSettingModalResourceGroupsQuery$variables = {
  projectId: string;
};
export type DeploymentSettingModalResourceGroupsQuery$data = {
  readonly scopedResourceGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
    }>;
  };
};
export type DeploymentSettingModalResourceGroupsQuery = {
  response: DeploymentSettingModalResourceGroupsQuery$data;
  variables: DeploymentSettingModalResourceGroupsQuery$variables;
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
    "name": "DeploymentSettingModalResourceGroupsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentSettingModalResourceGroupsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "50cd03ea53aa8e7961d8f634350fd20d",
    "id": null,
    "metadata": {},
    "name": "DeploymentSettingModalResourceGroupsQuery",
    "operationKind": "query",
    "text": "query DeploymentSettingModalResourceGroupsQuery(\n  $projectId: UUID!\n) {\n  scopedResourceGroups(scope: {projectIds: [$projectId]}, filter: {isActive: true}, limit: 2) {\n    items {\n      id\n      entityId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9ab62a3e3f73ce483bf750c0ced79590";

export default node;
