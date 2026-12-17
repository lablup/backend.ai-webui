/**
 * @generated SignedSource<<5a39defbf271ab3075c429ce3bd8ab81>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ContainerRegistriesPanelQuery$variables = {
  limit: number;
  namespaceLimit: number;
  offset: number;
};
export type ContainerRegistriesPanelQuery$data = {
  readonly registries: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly namespaces: {
        readonly items: ReadonlyArray<{
          readonly entityId: string;
          readonly isGlobal: boolean;
          readonly namespace: string;
        }>;
        readonly totalCount: number;
      };
      readonly registryName: string;
      readonly type: string;
      readonly url: string;
    }>;
    readonly totalCount: number;
  }, unknown>;
};
export type ContainerRegistriesPanelQuery = {
  response: ContainerRegistriesPanelQuery$data;
  variables: ContainerRegistriesPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "namespaceLimit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "registryName": "ASC"
      }
    ]
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "registryName",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "url",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v9 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "namespaceLimit"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "namespace": "ASC"
      }
    ]
  }
],
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "namespace",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "isGlobal",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistriesPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": "registries",
          "args": (v3/*: any*/),
          "concreteType": "ContainerRegistryPage",
          "kind": "LinkedField",
          "name": "adminContainerRegistries",
          "plural": false,
          "selections": [
            (v4/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "ContainerRegistry",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v5/*: any*/),
                (v6/*: any*/),
                (v7/*: any*/),
                (v8/*: any*/),
                {
                  "alias": null,
                  "args": (v9/*: any*/),
                  "concreteType": "ContainerRegistryNamespacePage",
                  "kind": "LinkedField",
                  "name": "namespaces",
                  "plural": false,
                  "selections": [
                    (v4/*: any*/),
                    {
                      "alias": null,
                      "args": null,
                      "concreteType": "ContainerRegistryNamespace",
                      "kind": "LinkedField",
                      "name": "items",
                      "plural": true,
                      "selections": [
                        (v5/*: any*/),
                        (v10/*: any*/),
                        (v11/*: any*/)
                      ],
                      "storageKey": null
                    }
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "ContainerRegistriesPanelQuery",
    "selections": [
      {
        "alias": "registries",
        "args": (v3/*: any*/),
        "concreteType": "ContainerRegistryPage",
        "kind": "LinkedField",
        "name": "adminContainerRegistries",
        "plural": false,
        "selections": [
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              {
                "alias": null,
                "args": (v9/*: any*/),
                "concreteType": "ContainerRegistryNamespacePage",
                "kind": "LinkedField",
                "name": "namespaces",
                "plural": false,
                "selections": [
                  (v4/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ContainerRegistryNamespace",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v5/*: any*/),
                      (v10/*: any*/),
                      (v11/*: any*/),
                      (v12/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              (v12/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "a397c6cf6b4bd086c8ee6fc1ddc8cda3",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistriesPanelQuery",
    "operationKind": "query",
    "text": "query ContainerRegistriesPanelQuery(\n  $limit: Int!\n  $offset: Int!\n  $namespaceLimit: Int!\n) {\n  registries: adminContainerRegistries(orderBy: [{registryName: ASC}], limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      entityId\n      registryName\n      url\n      type\n      namespaces(orderBy: [{namespace: ASC}], limit: $namespaceLimit) {\n        totalCount\n        items {\n          entityId\n          namespace\n          isGlobal\n          id\n        }\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "09f0c1f995d73c58071bd5dd45efd575";

export default node;
