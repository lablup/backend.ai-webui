/**
 * @generated SignedSource<<3d91dd23a9a9a1eb6fd2b2ea54b90cba>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectResourceGroupWarningIconQuery$variables = {
  domainId: string;
  projectId: string;
  resourceGroupId: string;
};
export type ProjectResourceGroupWarningIconQuery$data = {
  readonly allowed: {
    readonly totalCount: number;
  };
};
export type ProjectResourceGroupWarningIconQuery = {
  response: ProjectResourceGroupWarningIconQuery$data;
  variables: ProjectResourceGroupWarningIconQuery$variables;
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
    "name": "ProjectResourceGroupWarningIconQuery",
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
    "name": "ProjectResourceGroupWarningIconQuery",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "2b7e9e29e1fd8ed0f86f777d7ae84464",
    "id": null,
    "metadata": {},
    "name": "ProjectResourceGroupWarningIconQuery",
    "operationKind": "query",
    "text": "query ProjectResourceGroupWarningIconQuery(\n  $resourceGroupId: UUID!\n  $projectId: UUID!\n  $domainId: UUID!\n) {\n  allowed: adminResourceGroups(filter: {entityId: {equals: $resourceGroupId}, OR: [{projects: {some: {projectId: {equals: $projectId}}}}, {domains: {some: {domainId: {equals: $domainId}}}}]}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "2670bed870b174756ad3a0ebab5e8d4b";

export default node;
