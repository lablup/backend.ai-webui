/**
 * @generated SignedSource<<655cccd470482c6cd584696d9408325c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ContainerRegistryServerModalTestQuery$variables = Record<PropertyKey, never>;
export type ContainerRegistryServerModalTestQuery$data = {
  readonly adminContainerRegistries: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ContainerRegistryServerModalFragment">;
    }>;
  };
};
export type ContainerRegistryServerModalTestQuery = {
  response: ContainerRegistryServerModalTestQuery$data;
  variables: ContainerRegistryServerModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v1 = [
  (v0/*: any*/)
],
v2 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistryServerModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ContainerRegistryPage",
        "kind": "LinkedField",
        "name": "adminContainerRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ContainerRegistryServerModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminContainerRegistries(limit:1)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ContainerRegistryServerModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ContainerRegistryPage",
        "kind": "LinkedField",
        "name": "adminContainerRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "registryName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "url",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "type",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "sslVerify",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "settings",
                "storageKey": null
              },
              {
                "alias": null,
                "args": [
                  (v0/*: any*/),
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
                "concreteType": "ContainerRegistryNamespacePage",
                "kind": "LinkedField",
                "name": "namespaces",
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
                "storageKey": "namespaces(limit:1,orderBy:[{\"namespace\":\"ASC\"}])"
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminContainerRegistries(limit:1)"
      }
    ]
  },
  "params": {
    "cacheID": "fde05c77f3e2f4e4cb417b23e940ded6",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminContainerRegistries": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ContainerRegistryPage"
        },
        "adminContainerRegistries.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ContainerRegistry"
        },
        "adminContainerRegistries.items.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "adminContainerRegistries.items.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "adminContainerRegistries.items.namespaces": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ContainerRegistryNamespacePage"
        },
        "adminContainerRegistries.items.namespaces.totalCount": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Int"
        },
        "adminContainerRegistries.items.registryName": (v2/*: any*/),
        "adminContainerRegistries.items.settings": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "JSON"
        },
        "adminContainerRegistries.items.sslVerify": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "adminContainerRegistries.items.type": (v2/*: any*/),
        "adminContainerRegistries.items.url": (v2/*: any*/)
      }
    },
    "name": "ContainerRegistryServerModalTestQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryServerModalTestQuery {\n  adminContainerRegistries(limit: 1) {\n    items {\n      ...ContainerRegistryServerModalFragment\n      id\n    }\n  }\n}\n\nfragment ContainerRegistryServerModalFragment on ContainerRegistry {\n  entityId\n  registryName\n  url\n  type\n  sslVerify\n  settings\n  namespaces(orderBy: [{namespace: ASC}], limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "d9e213eb4431bf63784dabc5df33caba";

export default node;
