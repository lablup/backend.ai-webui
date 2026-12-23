/**
 * @generated SignedSource<<5663b66fae09673a922d4e924f79d253>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type VFolderScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type DeploymentScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type useAuditLogTargetNamesQuery$variables = {
  deploymentIds: ReadonlyArray<string>;
  deploymentScope: DeploymentScope;
  readAllDeployments: boolean;
  readAllSessions: boolean;
  readAllVFolders: boolean;
  readProjectDeployments: boolean;
  readProjectSessions: boolean;
  readProjectVFolders: boolean;
  sessionIds: ReadonlyArray<string>;
  sessionScope: SessionScope;
  vfolderIds: ReadonlyArray<string>;
  vfolderScope: VFolderScope;
};
export type useAuditLogTargetNamesQuery$data = {
  readonly adminDeployments?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  } | null | undefined;
  readonly adminSessions?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  } | null | undefined;
  readonly adminVFolders?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  } | null | undefined;
  readonly scopedDeployments?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  } | null | undefined;
  readonly scopedSessions?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  } | null | undefined;
  readonly scopedVFolders?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  } | null | undefined;
};
export type useAuditLogTargetNamesQuery = {
  response: useAuditLogTargetNamesQuery$data;
  variables: useAuditLogTargetNamesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "deploymentIds"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "deploymentScope"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "readAllDeployments"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "readAllSessions"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "readAllVFolders"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "readProjectDeployments"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "readProjectSessions"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "readProjectVFolders"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sessionIds"
},
v9 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sessionScope"
},
v10 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderIds"
},
v11 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderScope"
},
v12 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "in",
          "variableName": "sessionIds"
        }
      ],
      "kind": "ObjectValue",
      "name": "entityId"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v13 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v14 = [
  (v12/*: any*/),
  (v13/*: any*/)
],
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v17 = [
  (v15/*: any*/),
  (v16/*: any*/)
],
v18 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v17/*: any*/),
    "storageKey": null
  }
],
v19 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "in",
          "variableName": "vfolderIds"
        }
      ],
      "kind": "ObjectValue",
      "name": "entityId"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v20 = [
  (v19/*: any*/),
  (v13/*: any*/)
],
v21 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "VFolder",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v17/*: any*/),
    "storageKey": null
  }
],
v22 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "in",
          "variableName": "deploymentIds"
        }
      ],
      "kind": "ObjectValue",
      "name": "entityId"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v23 = [
  (v22/*: any*/),
  (v13/*: any*/)
],
v24 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Deployment",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v17/*: any*/),
    "storageKey": null
  }
],
v25 = [
  (v12/*: any*/),
  (v13/*: any*/),
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "sessionScope"
  }
],
v26 = [
  (v19/*: any*/),
  (v13/*: any*/),
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "vfolderScope"
  }
],
v27 = [
  (v22/*: any*/),
  (v13/*: any*/),
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "deploymentScope"
  }
],
v28 = [
  (v15/*: any*/),
  (v16/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "id",
    "storageKey": null
  }
],
v29 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v28/*: any*/),
    "storageKey": null
  }
],
v30 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "VFolder",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v28/*: any*/),
    "storageKey": null
  }
],
v31 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Deployment",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": (v28/*: any*/),
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/),
      (v10/*: any*/),
      (v11/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "useAuditLogTargetNamesQuery",
    "selections": [
      {
        "condition": "readAllSessions",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v14/*: any*/),
              "concreteType": "SessionPage",
              "kind": "LinkedField",
              "name": "adminSessions",
              "plural": false,
              "selections": (v18/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "readAllVFolders",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v20/*: any*/),
              "concreteType": "VFolderPage",
              "kind": "LinkedField",
              "name": "adminVFolders",
              "plural": false,
              "selections": (v21/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "readAllDeployments",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v23/*: any*/),
              "concreteType": "DeploymentPage",
              "kind": "LinkedField",
              "name": "adminDeployments",
              "plural": false,
              "selections": (v24/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "readProjectSessions",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v25/*: any*/),
              "concreteType": "SessionPage",
              "kind": "LinkedField",
              "name": "scopedSessions",
              "plural": false,
              "selections": (v18/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "readProjectVFolders",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v26/*: any*/),
              "concreteType": "VFolderPage",
              "kind": "LinkedField",
              "name": "scopedVFolders",
              "plural": false,
              "selections": (v21/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "readProjectDeployments",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v27/*: any*/),
              "concreteType": "DeploymentPage",
              "kind": "LinkedField",
              "name": "scopedDeployments",
              "plural": false,
              "selections": (v24/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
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
      (v8/*: any*/),
      (v10/*: any*/),
      (v0/*: any*/),
      (v9/*: any*/),
      (v11/*: any*/),
      (v1/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Operation",
    "name": "useAuditLogTargetNamesQuery",
    "selections": [
      {
        "condition": "readAllSessions",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v14/*: any*/),
            "concreteType": "SessionPage",
            "kind": "LinkedField",
            "name": "adminSessions",
            "plural": false,
            "selections": (v29/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "readAllVFolders",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v20/*: any*/),
            "concreteType": "VFolderPage",
            "kind": "LinkedField",
            "name": "adminVFolders",
            "plural": false,
            "selections": (v30/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "readAllDeployments",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v23/*: any*/),
            "concreteType": "DeploymentPage",
            "kind": "LinkedField",
            "name": "adminDeployments",
            "plural": false,
            "selections": (v31/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "readProjectSessions",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v25/*: any*/),
            "concreteType": "SessionPage",
            "kind": "LinkedField",
            "name": "scopedSessions",
            "plural": false,
            "selections": (v29/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "readProjectVFolders",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v26/*: any*/),
            "concreteType": "VFolderPage",
            "kind": "LinkedField",
            "name": "scopedVFolders",
            "plural": false,
            "selections": (v30/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "readProjectDeployments",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v27/*: any*/),
            "concreteType": "DeploymentPage",
            "kind": "LinkedField",
            "name": "scopedDeployments",
            "plural": false,
            "selections": (v31/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "84438813427ad5fcaaf688a224144fe9",
    "id": null,
    "metadata": {},
    "name": "useAuditLogTargetNamesQuery",
    "operationKind": "query",
    "text": "query useAuditLogTargetNamesQuery(\n  $sessionIds: [UUID!]!\n  $vfolderIds: [UUID!]!\n  $deploymentIds: [UUID!]!\n  $sessionScope: SessionScope!\n  $vfolderScope: VFolderScope!\n  $deploymentScope: DeploymentScope!\n  $readAllSessions: Boolean!\n  $readAllVFolders: Boolean!\n  $readAllDeployments: Boolean!\n  $readProjectSessions: Boolean!\n  $readProjectVFolders: Boolean!\n  $readProjectDeployments: Boolean!\n) {\n  adminSessions(filter: {entityId: {in: $sessionIds}}, limit: 100) @include(if: $readAllSessions) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  adminVFolders(filter: {entityId: {in: $vfolderIds}}, limit: 100) @include(if: $readAllVFolders) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  adminDeployments(filter: {entityId: {in: $deploymentIds}}, limit: 100) @include(if: $readAllDeployments) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  scopedSessions(scope: $sessionScope, filter: {entityId: {in: $sessionIds}}, limit: 100) @include(if: $readProjectSessions) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  scopedVFolders(scope: $vfolderScope, filter: {entityId: {in: $vfolderIds}}, limit: 100) @include(if: $readProjectVFolders) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  scopedDeployments(scope: $deploymentScope, filter: {entityId: {in: $deploymentIds}}, limit: 100) @include(if: $readProjectDeployments) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fa28b869379328b8a6a3833a1bcac496";

export default node;
