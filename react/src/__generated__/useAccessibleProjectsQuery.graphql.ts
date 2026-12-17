/**
 * @generated SignedSource<<55831371d6a94f9e18421a5c3c934333>>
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
  hasDomain: boolean;
  isDomainAdmin: boolean;
  isSuperAdmin: boolean;
};
export type useAccessibleProjectsQuery$data = {
  readonly admin0?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly admin1?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly admin2?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly admin3?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly admin4?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly my0?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly my1?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly my2?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly my3?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly my4?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly scoped0?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly scoped1?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly scoped2?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly scoped3?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
  }, unknown>;
  readonly scoped4?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly resourcePolicy: {
        readonly name: string;
      } | null | undefined;
      readonly type: ProjectType;
    }>;
    readonly totalCount: number;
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
  "name": "hasDomain"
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
      "kind": "Variable",
      "name": "equals",
      "variableName": "domainId"
    }
  ],
  "kind": "ObjectValue",
  "name": "domainId"
},
v5 = {
  "fields": [
    (v4/*: any*/)
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v6 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v7 = {
  "kind": "Literal",
  "name": "offset",
  "value": 0
},
v8 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "name": "ASC"
    }
  ]
},
v9 = [
  (v5/*: any*/),
  (v6/*: any*/),
  (v7/*: any*/),
  (v8/*: any*/)
],
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v15 = [
  (v10/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePolicy",
        "kind": "LinkedField",
        "name": "resourcePolicy",
        "plural": false,
        "selections": [
          (v13/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v16 = {
  "kind": "Literal",
  "name": "offset",
  "value": 100
},
v17 = [
  (v5/*: any*/),
  (v6/*: any*/),
  (v16/*: any*/),
  (v8/*: any*/)
],
v18 = {
  "kind": "Literal",
  "name": "offset",
  "value": 200
},
v19 = [
  (v5/*: any*/),
  (v6/*: any*/),
  (v18/*: any*/),
  (v8/*: any*/)
],
v20 = {
  "kind": "Literal",
  "name": "offset",
  "value": 300
},
v21 = [
  (v5/*: any*/),
  (v6/*: any*/),
  (v20/*: any*/),
  (v8/*: any*/)
],
v22 = {
  "kind": "Literal",
  "name": "offset",
  "value": 400
},
v23 = [
  (v5/*: any*/),
  (v6/*: any*/),
  (v22/*: any*/),
  (v8/*: any*/)
],
v24 = {
  "in": [
    "GENERAL",
    "MODEL_STORE"
  ]
},
v25 = {
  "fields": [
    (v4/*: any*/),
    {
      "kind": "Literal",
      "name": "type",
      "value": (v24/*: any*/)
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v26 = [
  (v25/*: any*/),
  (v6/*: any*/),
  (v7/*: any*/),
  (v8/*: any*/)
],
v27 = [
  (v25/*: any*/),
  (v6/*: any*/),
  (v16/*: any*/),
  (v8/*: any*/)
],
v28 = [
  (v25/*: any*/),
  (v6/*: any*/),
  (v18/*: any*/),
  (v8/*: any*/)
],
v29 = [
  (v25/*: any*/),
  (v6/*: any*/),
  (v20/*: any*/),
  (v8/*: any*/)
],
v30 = [
  (v25/*: any*/),
  (v6/*: any*/),
  (v22/*: any*/),
  (v8/*: any*/)
],
v31 = {
  "kind": "Literal",
  "name": "filter",
  "value": {
    "type": (v24/*: any*/)
  }
},
v32 = {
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
},
v33 = [
  (v31/*: any*/),
  (v6/*: any*/),
  (v7/*: any*/),
  (v8/*: any*/),
  (v32/*: any*/)
],
v34 = [
  (v31/*: any*/),
  (v6/*: any*/),
  (v16/*: any*/),
  (v8/*: any*/),
  (v32/*: any*/)
],
v35 = [
  (v31/*: any*/),
  (v6/*: any*/),
  (v18/*: any*/),
  (v8/*: any*/),
  (v32/*: any*/)
],
v36 = [
  (v31/*: any*/),
  (v6/*: any*/),
  (v20/*: any*/),
  (v8/*: any*/),
  (v32/*: any*/)
],
v37 = [
  (v31/*: any*/),
  (v6/*: any*/),
  (v22/*: any*/),
  (v8/*: any*/),
  (v32/*: any*/)
],
v38 = [
  (v10/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePolicy",
        "kind": "LinkedField",
        "name": "resourcePolicy",
        "plural": false,
        "selections": [
          (v13/*: any*/),
          (v11/*: any*/)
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
        "condition": "hasDomain",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": "my0",
              "args": (v9/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "myProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "my1",
              "args": (v17/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "myProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "my2",
              "args": (v19/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "myProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "my3",
              "args": (v21/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "myProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "my4",
              "args": (v23/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "myProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": "admin0",
              "args": (v26/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "adminProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "admin1",
              "args": (v27/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "adminProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "admin2",
              "args": (v28/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "adminProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "admin3",
              "args": (v29/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "adminProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "admin4",
              "args": (v30/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "adminProjects",
              "plural": false,
              "selections": (v15/*: any*/),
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
              "alias": "scoped0",
              "args": (v33/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "scopedProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "scoped1",
              "args": (v34/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "scopedProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "scoped2",
              "args": (v35/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "scopedProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "scoped3",
              "args": (v36/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "scopedProjects",
              "plural": false,
              "selections": (v15/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": {
              "alias": "scoped4",
              "args": (v37/*: any*/),
              "concreteType": "ProjectPage",
              "kind": "LinkedField",
              "name": "scopedProjects",
              "plural": false,
              "selections": (v15/*: any*/),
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
      (v1/*: any*/),
      (v3/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "useAccessibleProjectsQuery",
    "selections": [
      {
        "condition": "hasDomain",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": "my0",
            "args": (v9/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "myProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "my1",
            "args": (v17/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "myProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "my2",
            "args": (v19/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "myProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "my3",
            "args": (v21/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "myProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "my4",
            "args": (v23/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "myProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": "admin0",
            "args": (v26/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "admin1",
            "args": (v27/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "admin2",
            "args": (v28/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "admin3",
            "args": (v29/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "admin4",
            "args": (v30/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v38/*: any*/),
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
            "alias": "scoped0",
            "args": (v33/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "scoped1",
            "args": (v34/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "scoped2",
            "args": (v35/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "scoped3",
            "args": (v36/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          },
          {
            "alias": "scoped4",
            "args": (v37/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v38/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "8e96db9440234b1181e6f431a93cd288",
    "id": null,
    "metadata": {},
    "name": "useAccessibleProjectsQuery",
    "operationKind": "query",
    "text": "query useAccessibleProjectsQuery(\n  $hasDomain: Boolean!\n  $isSuperAdmin: Boolean!\n  $isDomainAdmin: Boolean!\n  $domainId: UUID!\n) {\n  my0: myProjects(filter: {domainId: {equals: $domainId}}, orderBy: [{name: ASC}], limit: 100, offset: 0) @include(if: $hasDomain) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  my1: myProjects(filter: {domainId: {equals: $domainId}}, orderBy: [{name: ASC}], limit: 100, offset: 100) @include(if: $hasDomain) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  my2: myProjects(filter: {domainId: {equals: $domainId}}, orderBy: [{name: ASC}], limit: 100, offset: 200) @include(if: $hasDomain) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  my3: myProjects(filter: {domainId: {equals: $domainId}}, orderBy: [{name: ASC}], limit: 100, offset: 300) @include(if: $hasDomain) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  my4: myProjects(filter: {domainId: {equals: $domainId}}, orderBy: [{name: ASC}], limit: 100, offset: 400) @include(if: $hasDomain) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  admin0: adminProjects(filter: {domainId: {equals: $domainId}, type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 0) @include(if: $isSuperAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  admin1: adminProjects(filter: {domainId: {equals: $domainId}, type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 100) @include(if: $isSuperAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  admin2: adminProjects(filter: {domainId: {equals: $domainId}, type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 200) @include(if: $isSuperAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  admin3: adminProjects(filter: {domainId: {equals: $domainId}, type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 300) @include(if: $isSuperAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  admin4: adminProjects(filter: {domainId: {equals: $domainId}, type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 400) @include(if: $isSuperAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  scoped0: scopedProjects(scope: {domainIds: [$domainId]}, filter: {type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 0) @include(if: $isDomainAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  scoped1: scopedProjects(scope: {domainIds: [$domainId]}, filter: {type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 100) @include(if: $isDomainAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  scoped2: scopedProjects(scope: {domainIds: [$domainId]}, filter: {type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 200) @include(if: $isDomainAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  scoped3: scopedProjects(scope: {domainIds: [$domainId]}, filter: {type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 300) @include(if: $isDomainAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n  scoped4: scopedProjects(scope: {domainIds: [$domainId]}, filter: {type: {in: [GENERAL, MODEL_STORE]}}, orderBy: [{name: ASC}], limit: 100, offset: 400) @include(if: $isDomainAdmin) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      type\n      resourcePolicy {\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a0c1b452e6b427ac6a83f2a6ed6afd66";

export default node;
