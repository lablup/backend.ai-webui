/**
 * @generated SignedSource<<73704507a25c8f630ad3f6703ccfac22>>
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
  readonly project: {
    readonly name: string;
  } | null | undefined;
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
  readonly viaDomain: {
    readonly totalCount: number;
  };
  readonly viaProject: {
    readonly totalCount: number;
  };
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
v8 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v9 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v10 = {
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
        (v7/*: any*/)
      ],
      "kind": "ObjectValue",
      "name": "filter"
    },
    (v8/*: any*/)
  ],
  "concreteType": "ProjectResourceGroupPage",
  "kind": "LinkedField",
  "name": "adminProjectResourceGroups",
  "plural": false,
  "selections": (v9/*: any*/),
  "storageKey": null
},
v11 = {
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
        (v7/*: any*/)
      ],
      "kind": "ObjectValue",
      "name": "filter"
    },
    (v8/*: any*/)
  ],
  "concreteType": "DomainResourceGroupPage",
  "kind": "LinkedField",
  "name": "adminDomainResourceGroups",
  "plural": false,
  "selections": (v9/*: any*/),
  "storageKey": null
},
v12 = [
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
      (v10/*: any*/),
      (v11/*: any*/)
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
        "selections": (v12/*: any*/),
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": (v12/*: any*/),
        "storageKey": null
      },
      (v10/*: any*/),
      (v11/*: any*/)
    ]
  },
  "params": {
    "cacheID": "685dba3ad3612d3d8a7c04dfb8ea4fdf",
    "id": null,
    "metadata": {},
    "name": "UserResourceGroupAlertQuery",
    "operationKind": "query",
    "text": "query UserResourceGroupAlertQuery(\n  $resourceGroupId: UUID!\n  $domainId: UUID!\n  $projectId: UUID!\n) {\n  project(id: $projectId) {\n    name\n    id\n  }\n  resourceGroup(id: $resourceGroupId) {\n    name\n    id\n  }\n  viaProject: adminProjectResourceGroups(filter: {resourceGroupId: {equals: $resourceGroupId}, projectId: {equals: $projectId}}, limit: 1) {\n    totalCount\n  }\n  viaDomain: adminDomainResourceGroups(filter: {resourceGroupId: {equals: $resourceGroupId}, domainId: {equals: $domainId}}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "e39c071b3df07402f465108c3f775fc8";

export default node;
