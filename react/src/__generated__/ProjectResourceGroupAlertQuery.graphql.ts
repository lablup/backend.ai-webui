/**
 * @generated SignedSource<<3cae1975b3b0594953027647fddd0637>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectResourceGroupAlertQuery$variables = {
  domainId: string;
  projectId: string;
  resourceGroupId: string;
};
export type ProjectResourceGroupAlertQuery$data = {
  readonly viaDomain: {
    readonly totalCount: number;
  };
  readonly viaProject: {
    readonly totalCount: number;
  };
};
export type ProjectResourceGroupAlertQuery = {
  response: ProjectResourceGroupAlertQuery$data;
  variables: ProjectResourceGroupAlertQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "resourceGroupId"
},
v3 = {
  "fields": [
    {
      "kind": "Variable",
      "name": "equals",
      "variableName": "resourceGroupId"
    }
  ],
  "kind": "ObjectValue",
  "name": "resourceGroupId"
},
v4 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v5 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v6 = [
  {
    "alias": "viaProject",
    "args": [
      {
        "fields": [
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "equals",
                "variableName": "projectId"
              }
            ],
            "kind": "ObjectValue",
            "name": "projectId"
          },
          (v3/*: any*/)
        ],
        "kind": "ObjectValue",
        "name": "filter"
      },
      (v4/*: any*/)
    ],
    "concreteType": "ProjectResourceGroupPage",
    "kind": "LinkedField",
    "name": "adminProjectResourceGroups",
    "plural": false,
    "selections": (v5/*: any*/),
    "storageKey": null
  },
  {
    "alias": "viaDomain",
    "args": [
      {
        "fields": [
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "equals",
                "variableName": "domainId"
              }
            ],
            "kind": "ObjectValue",
            "name": "domainId"
          },
          (v3/*: any*/)
        ],
        "kind": "ObjectValue",
        "name": "filter"
      },
      (v4/*: any*/)
    ],
    "concreteType": "DomainResourceGroupPage",
    "kind": "LinkedField",
    "name": "adminDomainResourceGroups",
    "plural": false,
    "selections": (v5/*: any*/),
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectResourceGroupAlertQuery",
    "selections": (v6/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "ProjectResourceGroupAlertQuery",
    "selections": (v6/*: any*/)
  },
  "params": {
    "cacheID": "8280dc4315618903cc869cf322737c66",
    "id": null,
    "metadata": {},
    "name": "ProjectResourceGroupAlertQuery",
    "operationKind": "query",
    "text": "query ProjectResourceGroupAlertQuery(\n  $resourceGroupId: UUID!\n  $projectId: UUID!\n  $domainId: UUID!\n) {\n  viaProject: adminProjectResourceGroups(filter: {resourceGroupId: {equals: $resourceGroupId}, projectId: {equals: $projectId}}, limit: 1) {\n    totalCount\n  }\n  viaDomain: adminDomainResourceGroups(filter: {resourceGroupId: {equals: $resourceGroupId}, domainId: {equals: $domainId}}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "08ac5affc910d1947f8d4840cd9ea9aa";

export default node;
