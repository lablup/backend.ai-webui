/**
 * @generated SignedSource<<0d7a18806ff54bfb000c846c88060e2d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type SessionLinkedItemsQuery$variables = {
  id: string;
};
export type SessionLinkedItemsQuery$data = {
  readonly session: {
    readonly dependencies: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
    readonly dependencyIds: ReadonlyArray<string>;
    readonly mainKernelGroup: {
      readonly vfolderMounts: {
        readonly items: ReadonlyArray<{
          readonly fieldId: string;
          readonly mountDestination: string;
          readonly mountPermission: VFolderMountPermission;
          readonly vfolder: {
            readonly entityId: string;
            readonly name: string;
          } | null | undefined;
        }>;
        readonly totalCount: number;
      };
    } | null | undefined;
    readonly replica: {
      readonly deploymentId: string;
      readonly revision: {
        readonly deployment: {
          readonly name: string;
        } | null | undefined;
      } | null | undefined;
    } | null | undefined;
  };
};
export type SessionLinkedItemsQuery = {
  response: SessionLinkedItemsQuery$data;
  variables: SessionLinkedItemsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountPermission",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = [
  (v7/*: any*/),
  (v8/*: any*/)
],
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "deploymentId",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "dependencyIds",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v13 = [
  (v7/*: any*/),
  (v8/*: any*/),
  (v12/*: any*/)
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionLinkedItemsQuery",
    "selections": [
      {
        "kind": "RequiredField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "Session",
          "kind": "LinkedField",
          "name": "session",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "KernelGroup",
              "kind": "LinkedField",
              "name": "mainKernelGroup",
              "plural": false,
              "selections": [
                {
                  "alias": null,
                  "args": (v2/*: any*/),
                  "concreteType": "KernelGroupVFolderMountPage",
                  "kind": "LinkedField",
                  "name": "vfolderMounts",
                  "plural": false,
                  "selections": [
                    (v3/*: any*/),
                    {
                      "alias": null,
                      "args": null,
                      "concreteType": "KernelGroupVFolderMount",
                      "kind": "LinkedField",
                      "name": "items",
                      "plural": true,
                      "selections": [
                        (v4/*: any*/),
                        (v5/*: any*/),
                        (v6/*: any*/),
                        {
                          "alias": null,
                          "args": null,
                          "concreteType": "VFolder",
                          "kind": "LinkedField",
                          "name": "vfolder",
                          "plural": false,
                          "selections": (v9/*: any*/),
                          "storageKey": null
                        }
                      ],
                      "storageKey": null
                    }
                  ],
                  "storageKey": "vfolderMounts(limit:100)"
                }
              ],
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Replica",
              "kind": "LinkedField",
              "name": "replica",
              "plural": false,
              "selections": [
                (v10/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "DeploymentRevision",
                  "kind": "LinkedField",
                  "name": "revision",
                  "plural": false,
                  "selections": [
                    {
                      "alias": null,
                      "args": null,
                      "concreteType": "Deployment",
                      "kind": "LinkedField",
                      "name": "deployment",
                      "plural": false,
                      "selections": [
                        (v8/*: any*/)
                      ],
                      "storageKey": null
                    }
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Session",
              "kind": "LinkedField",
              "name": "dependencies",
              "plural": true,
              "selections": (v9/*: any*/),
              "storageKey": null
            },
            (v11/*: any*/)
          ],
          "storageKey": null
        },
        "action": "THROW"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SessionLinkedItemsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "KernelGroup",
            "kind": "LinkedField",
            "name": "mainKernelGroup",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v2/*: any*/),
                "concreteType": "KernelGroupVFolderMountPage",
                "kind": "LinkedField",
                "name": "vfolderMounts",
                "plural": false,
                "selections": [
                  (v3/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "KernelGroupVFolderMount",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v4/*: any*/),
                      (v5/*: any*/),
                      (v6/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "VFolder",
                        "kind": "LinkedField",
                        "name": "vfolder",
                        "plural": false,
                        "selections": (v13/*: any*/),
                        "storageKey": null
                      },
                      (v12/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "vfolderMounts(limit:100)"
              },
              (v12/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Replica",
            "kind": "LinkedField",
            "name": "replica",
            "plural": false,
            "selections": [
              (v10/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "DeploymentRevision",
                "kind": "LinkedField",
                "name": "revision",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Deployment",
                    "kind": "LinkedField",
                    "name": "deployment",
                    "plural": false,
                    "selections": [
                      (v8/*: any*/),
                      (v12/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v12/*: any*/)
                ],
                "storageKey": null
              },
              (v12/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "dependencies",
            "plural": true,
            "selections": (v13/*: any*/),
            "storageKey": null
          },
          (v11/*: any*/),
          (v12/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "fc99de4d565b462a98b07ca341b9a3a0",
    "id": null,
    "metadata": {},
    "name": "SessionLinkedItemsQuery",
    "operationKind": "query",
    "text": "query SessionLinkedItemsQuery(\n  $id: UUID!\n) {\n  session(id: $id) {\n    mainKernelGroup {\n      vfolderMounts(limit: 100) {\n        totalCount\n        items {\n          fieldId\n          mountDestination\n          mountPermission\n          vfolder {\n            entityId\n            name\n            id\n          }\n          id\n        }\n      }\n      id\n    }\n    replica {\n      deploymentId\n      revision {\n        deployment {\n          name\n          id\n        }\n        id\n      }\n      id\n    }\n    dependencies {\n      entityId\n      name\n      id\n    }\n    dependencyIds\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "d70790b6de9c4651b841b9475395ea84";

export default node;
