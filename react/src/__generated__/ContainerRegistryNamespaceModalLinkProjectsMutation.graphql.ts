/**
 * @generated SignedSource<<452cfe4b58b04dadcb2e9a73c29e744d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkLinkProjectContainerRegistryInput = {
  items: ReadonlyArray<ProjectContainerRegistryLinkInput>;
};
export type ProjectContainerRegistryLinkInput = {
  isDefault?: boolean | null | undefined;
  namespaceId: string;
  projectId: string;
};
export type ContainerRegistryNamespaceModalLinkProjectsMutation$variables = {
  input: PartialBulkLinkProjectContainerRegistryInput;
};
export type ContainerRegistryNamespaceModalLinkProjectsMutation$data = {
  readonly partialBulkLinkProjectContainerRegistry: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly projectId: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
      readonly namespaceId: string;
      readonly projectId: string;
    }>;
  };
};
export type ContainerRegistryNamespaceModalLinkProjectsMutation = {
  response: ContainerRegistryNamespaceModalLinkProjectsMutation$data;
  variables: ContainerRegistryNamespaceModalLinkProjectsMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "PartialBulkLinkProjectContainerRegistryPayload",
    "kind": "LinkedField",
    "name": "partialBulkLinkProjectContainerRegistry",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ProjectContainerRegistry",
        "kind": "LinkedField",
        "name": "successes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "namespaceId",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ProjectContainerRegistryFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "message",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistryNamespaceModalLinkProjectsMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryNamespaceModalLinkProjectsMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "012134009c1f13d4b02b2c36b49fee6b",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryNamespaceModalLinkProjectsMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryNamespaceModalLinkProjectsMutation(\n  $input: PartialBulkLinkProjectContainerRegistryInput!\n) {\n  partialBulkLinkProjectContainerRegistry(input: $input) {\n    successes {\n      id\n      projectId\n      namespaceId\n    }\n    failed {\n      projectId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9738b79df3ac3811bc43d27ea9c840ae";

export default node;
