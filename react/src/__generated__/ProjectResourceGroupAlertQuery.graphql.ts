/**
 * @generated SignedSource<<d5210be82a8235d76ac17b12f3af1a4b>>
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
  readonly allowed: {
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
v3 = [
  {
    "alias": "allowed",
    "args": [
      {
        "fields": [
          {
            "items": [
              {
                "fields": [
                  {
                    "fields": [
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
                          }
                        ],
                        "kind": "ObjectValue",
                        "name": "some"
                      }
                    ],
                    "kind": "ObjectValue",
                    "name": "projects"
                  }
                ],
                "kind": "ObjectValue",
                "name": "OR.0"
              },
              {
                "fields": [
                  {
                    "fields": [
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
                          }
                        ],
                        "kind": "ObjectValue",
                        "name": "some"
                      }
                    ],
                    "kind": "ObjectValue",
                    "name": "domains"
                  }
                ],
                "kind": "ObjectValue",
                "name": "OR.1"
              }
            ],
            "kind": "ListValue",
            "name": "OR"
          },
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "equals",
                "variableName": "resourceGroupId"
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
      }
    ],
    "concreteType": "ResourceGroupPage",
    "kind": "LinkedField",
    "name": "adminResourceGroups",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
        "storageKey": null
      }
    ],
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
    "selections": (v3/*: any*/),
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
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "a88a69916748694ec7111f6f517f7c69",
    "id": null,
    "metadata": {},
    "name": "ProjectResourceGroupAlertQuery",
    "operationKind": "query",
    "text": "query ProjectResourceGroupAlertQuery(\n  $resourceGroupId: UUID!\n  $projectId: UUID!\n  $domainId: UUID!\n) {\n  allowed: adminResourceGroups(filter: {entityId: {equals: $resourceGroupId}, OR: [{projects: {some: {projectId: {equals: $projectId}}}}, {domains: {some: {domainId: {equals: $domainId}}}}]}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "b69287052d9b8d1b1edbf29aae8a3fa2";

export default node;
