/**
 * @generated SignedSource<<417e9dadfa6e8c4aedf607b2be65514f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserResourceGroupAlertQuery$variables = {
  domainId: string;
  projectId: string;
  resourceGroupId: string;
};
export type UserResourceGroupAlertQuery$data = {
  readonly allowed: {
    readonly totalCount: number;
  };
  readonly project: {
    readonly name: string;
  } | null | undefined;
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
};
export type UserResourceGroupAlertQuery = {
  response: UserResourceGroupAlertQuery$data;
  variables: UserResourceGroupAlertQuery$variables;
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
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = [
  (v4/*: any*/)
],
v6 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "resourceGroupId"
  }
],
v7 = {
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
},
v8 = [
  (v4/*: any*/),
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
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "UserResourceGroupAlertQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": (v5/*: any*/),
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": (v5/*: any*/),
        "storageKey": null
      },
      (v7/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "UserResourceGroupAlertQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": (v8/*: any*/),
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": (v8/*: any*/),
        "storageKey": null
      },
      (v7/*: any*/)
    ]
  },
  "params": {
    "cacheID": "76799e8d2542f64815e9a720a53b0328",
    "id": null,
    "metadata": {},
    "name": "UserResourceGroupAlertQuery",
    "operationKind": "query",
    "text": "query UserResourceGroupAlertQuery(\n  $resourceGroupId: UUID!\n  $domainId: UUID!\n  $projectId: UUID!\n) {\n  project(id: $projectId) {\n    name\n    id\n  }\n  resourceGroup(id: $resourceGroupId) {\n    name\n    id\n  }\n  allowed: adminResourceGroups(filter: {entityId: {equals: $resourceGroupId}, OR: [{domains: {some: {domainId: {equals: $domainId}}}}, {projects: {some: {projectId: {equals: $projectId}}}}]}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "d185693677fcfa9200b9610c21f8c8d7";

export default node;
