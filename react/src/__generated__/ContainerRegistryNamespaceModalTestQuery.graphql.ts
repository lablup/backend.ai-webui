/**
 * @generated SignedSource<<a95ce6c3878fff33f716465b720bccfa>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ContainerRegistryNamespaceModalTestQuery$variables = Record<PropertyKey, never>;
export type ContainerRegistryNamespaceModalTestQuery$data = {
  readonly adminContainerRegistryNamespaces: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ContainerRegistryNamespaceModalFragment">;
    }>;
  };
};
export type ContainerRegistryNamespaceModalTestQuery = {
  response: ContainerRegistryNamespaceModalTestQuery$data;
  variables: ContainerRegistryNamespaceModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v3 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v4 = {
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
    "name": "ContainerRegistryNamespaceModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ContainerRegistryNamespacePage",
        "kind": "LinkedField",
        "name": "adminContainerRegistryNamespaces",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistryNamespace",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ContainerRegistryNamespaceModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminContainerRegistryNamespaces(limit:1)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ContainerRegistryNamespaceModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ContainerRegistryNamespacePage",
        "kind": "LinkedField",
        "name": "adminContainerRegistryNamespaces",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ContainerRegistryNamespace",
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
                "name": "registryId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "namespace",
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
                "args": null,
                "concreteType": "ContainerRegistry",
                "kind": "LinkedField",
                "name": "registry",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "registryName",
                    "storageKey": null
                  },
                  (v1/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": [
                  {
                    "kind": "Literal",
                    "name": "limit",
                    "value": 100
                  }
                ],
                "concreteType": "ProjectContainerRegistryPage",
                "kind": "LinkedField",
                "name": "projects",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ProjectContainerRegistry",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "projectId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Project",
                        "kind": "LinkedField",
                        "name": "project",
                        "plural": false,
                        "selections": [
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
                            "name": "state",
                            "storageKey": null
                          },
                          (v1/*: any*/)
                        ],
                        "storageKey": null
                      },
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "projects(limit:100)"
              },
              (v1/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminContainerRegistryNamespaces(limit:1)"
      }
    ]
  },
  "params": {
    "cacheID": "f4e7dac13d9b495365468d90e1c7b053",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminContainerRegistryNamespaces": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ContainerRegistryNamespacePage"
        },
        "adminContainerRegistryNamespaces.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ContainerRegistryNamespace"
        },
        "adminContainerRegistryNamespaces.items.entityId": (v2/*: any*/),
        "adminContainerRegistryNamespaces.items.id": (v3/*: any*/),
        "adminContainerRegistryNamespaces.items.namespace": (v4/*: any*/),
        "adminContainerRegistryNamespaces.items.projects": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ProjectContainerRegistryPage"
        },
        "adminContainerRegistryNamespaces.items.projects.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ProjectContainerRegistry"
        },
        "adminContainerRegistryNamespaces.items.projects.items.id": (v3/*: any*/),
        "adminContainerRegistryNamespaces.items.projects.items.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "adminContainerRegistryNamespaces.items.projects.items.project.id": (v3/*: any*/),
        "adminContainerRegistryNamespaces.items.projects.items.project.state": {
          "enumValues": [
            "READY",
            "DELETED",
            "PURGING"
          ],
          "nullable": false,
          "plural": false,
          "type": "ProjectState"
        },
        "adminContainerRegistryNamespaces.items.projects.items.project.type": {
          "enumValues": [
            "GENERAL",
            "MODEL_STORE",
            "PERSONAL"
          ],
          "nullable": false,
          "plural": false,
          "type": "ProjectType"
        },
        "adminContainerRegistryNamespaces.items.projects.items.projectId": (v2/*: any*/),
        "adminContainerRegistryNamespaces.items.registry": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ContainerRegistry"
        },
        "adminContainerRegistryNamespaces.items.registry.id": (v3/*: any*/),
        "adminContainerRegistryNamespaces.items.registry.registryName": (v4/*: any*/),
        "adminContainerRegistryNamespaces.items.registryId": (v2/*: any*/),
        "adminContainerRegistryNamespaces.items.settings": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "JSON"
        }
      }
    },
    "name": "ContainerRegistryNamespaceModalTestQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryNamespaceModalTestQuery {\n  adminContainerRegistryNamespaces(limit: 1) {\n    items {\n      ...ContainerRegistryNamespaceModalFragment\n      id\n    }\n  }\n}\n\nfragment ContainerRegistryNamespaceModalFragment on ContainerRegistryNamespace {\n  entityId\n  registryId\n  namespace\n  settings\n  registry {\n    registryName\n    id\n  }\n  projects(limit: 100) {\n    items {\n      projectId\n      project {\n        type\n        state\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d2e0d37801fc813a6121498751881829";

export default node;
