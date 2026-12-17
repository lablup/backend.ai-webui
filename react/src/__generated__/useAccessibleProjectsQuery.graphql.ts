/**
 * @generated SignedSource<<969bcbc27a1946ab117ae6ec7d36e3a8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type useAccessibleProjectsQuery$variables = {
  domainId: string;
  domainName: string;
  isDomainAdmin: boolean;
  isSuperAdmin: boolean;
};
export type useAccessibleProjectsQuery$data = {
  readonly adminProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
  };
  readonly myProjects: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
  };
  readonly scopedProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
  };
};
export type useAccessibleProjectsQuery = {
  response: useAccessibleProjectsQuery$data;
  variables: useAccessibleProjectsQuery$variables;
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
  "name": "domainName"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isDomainAdmin"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isSuperAdmin"
},
v4 = {
  "fields": [
    {
      "fields": [
        {
          "fields": [
            {
              "kind": "Variable",
              "name": "equals",
              "variableName": "domainName"
            }
          ],
          "kind": "ObjectValue",
          "name": "name"
        }
      ],
      "kind": "ObjectValue",
      "name": "some"
    }
  ],
  "kind": "ObjectValue",
  "name": "domain"
},
v5 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1000
},
v6 = [
  {
    "fields": [
      (v4/*: any*/)
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  (v5/*: any*/)
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v11 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/),
      (v10/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePolicy",
        "kind": "LinkedField",
        "name": "resourcePolicy",
        "plural": false,
        "selections": [
          (v9/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v12 = {
  "in": [
    "GENERAL",
    "MODEL_STORE"
  ]
},
v13 = [
  {
    "fields": [
      (v4/*: any*/),
      {
        "kind": "Literal",
        "name": "type",
        "value": (v12/*: any*/)
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  (v5/*: any*/)
],
v14 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "type": (v12/*: any*/)
    }
  },
  (v5/*: any*/),
  {
    "fields": [
      {
        "items": [
          {
            "kind": "Variable",
            "name": "domainIds.0",
            "variableName": "domainId"
          }
        ],
        "kind": "ListValue",
        "name": "domainIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
v15 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/),
      (v10/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePolicy",
        "kind": "LinkedField",
        "name": "resourcePolicy",
        "plural": false,
        "selections": [
          (v9/*: any*/),
          (v7/*: any*/)
        ],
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
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "useAccessibleProjectsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "myProjects",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      },
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v13/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v11/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isDomainAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v14/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v11/*: any*/),
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v3/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "useAccessibleProjectsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v6/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "myProjects",
        "plural": false,
        "selections": (v15/*: any*/),
        "storageKey": null
      },
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v13/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v15/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isDomainAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v14/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v15/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "260542412f3396b5deb2d12e62675de1",
    "id": null,
    "metadata": {},
    "name": "useAccessibleProjectsQuery",
    "operationKind": "query",
    "text": "query useAccessibleProjectsQuery(\n  $domainName: String!\n  $isSuperAdmin: Boolean!\n  $isDomainAdmin: Boolean!\n  $domainId: UUID!\n) {\n  myProjects(filter: {domain: {some: {name: {equals: $domainName}}}}, limit: 1000) {\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  adminProjects(filter: {domain: {some: {name: {equals: $domainName}}}, type: {in: [GENERAL, MODEL_STORE]}}, limit: 1000) @include(if: $isSuperAdmin) {\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  scopedProjects(scope: {domainIds: [$domainId]}, filter: {type: {in: [GENERAL, MODEL_STORE]}}, limit: 1000) @include(if: $isDomainAdmin) {\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ff8b8aae17539294c124ea77e7516423";

export default node;
