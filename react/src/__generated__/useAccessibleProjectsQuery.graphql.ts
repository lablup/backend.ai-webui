/**
 * @generated SignedSource<<525dc66f2ba9406f893cc3926a4fec9f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type useAccessibleProjectsQuery$variables = {
  domainId: string;
  isDomainAdmin: boolean;
  isSuperAdmin: boolean;
};
export type useAccessibleProjectsQuery$data = {
  readonly adminProjects?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
  }, unknown>;
  readonly myProjects: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
  }, unknown>;
  readonly scopedProjects?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
  }, unknown>;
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
  "name": "isDomainAdmin"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isSuperAdmin"
},
v3 = {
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
v4 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v5 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "name": "ASC"
    }
  ]
},
v6 = [
  {
    "fields": [
      (v3/*: any*/)
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  (v4/*: any*/),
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
      (v3/*: any*/),
      {
        "kind": "Literal",
        "name": "type",
        "value": (v12/*: any*/)
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  (v4/*: any*/),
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
  (v4/*: any*/),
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
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "useAccessibleProjectsQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v6/*: any*/),
          "concreteType": "ProjectPage",
          "kind": "LinkedField",
          "name": "myProjects",
          "plural": false,
          "selections": (v11/*: any*/),
          "storageKey": null
        },
        "to": "RESULT"
      },
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v13/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "adminProjects",
              "plural": false,
              "selections": (v11/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "isDomainAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v14/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "scopedProjects",
              "plural": false,
              "selections": (v11/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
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
      (v2/*: any*/),
      (v1/*: any*/),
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
    "cacheID": "a1a88ffdbee28a68a8bc70499c1acde9",
    "id": null,
    "metadata": {},
    "name": "useAccessibleProjectsQuery",
    "operationKind": "query",
    "text": "query useAccessibleProjectsQuery(\n  $isSuperAdmin: Boolean!\n  $isDomainAdmin: Boolean!\n  $domainId: UUID!\n) {\n  myProjects(filter: {domainId: {equals: $domainId}}, orderBy: [{name: ASC}], limit: 100) {\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  adminProjects(filter: {domainId: {equals: $domainId}, type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100) @include(if: $isSuperAdmin) {\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  scopedProjects(scope: {domainIds: [$domainId]}, filter: {type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100) @include(if: $isDomainAdmin) {\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "dcd9e30365bcfe9712dd6f2b6dbe87bd";

export default node;
