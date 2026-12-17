/**
 * @generated SignedSource<<a9194c7286de0164192820e0188fd71d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkUnlinkProjectContainerRegistryInput = {
  items: ReadonlyArray<ProjectContainerRegistryPairInput>;
};
export type ProjectContainerRegistryPairInput = {
  namespaceId: string;
  projectId: string;
};
export type ContainerRegistryNamespaceModalUnlinkProjectsMutation$variables = {
  input: PartialBulkUnlinkProjectContainerRegistryInput;
};
export type ContainerRegistryNamespaceModalUnlinkProjectsMutation$data = {
  readonly partialBulkUnlinkProjectContainerRegistry: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly projectId: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly namespaceId: string;
      readonly projectId: string;
      readonly purgedId: string;
    }>;
  };
};
export type ContainerRegistryNamespaceModalUnlinkProjectsMutation = {
  response: ContainerRegistryNamespaceModalUnlinkProjectsMutation$data;
  variables: ContainerRegistryNamespaceModalUnlinkProjectsMutation$variables;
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
    "concreteType": "PartialBulkUnlinkProjectContainerRegistryPayload",
    "kind": "LinkedField",
    "name": "partialBulkUnlinkProjectContainerRegistry",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "UnlinkedProjectContainerRegistry",
        "kind": "LinkedField",
        "name": "successes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "purgedId",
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
    "name": "ContainerRegistryNamespaceModalUnlinkProjectsMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryNamespaceModalUnlinkProjectsMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "09883392993a9a2f2b04cb85d83b0623",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryNamespaceModalUnlinkProjectsMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryNamespaceModalUnlinkProjectsMutation(\n  $input: PartialBulkUnlinkProjectContainerRegistryInput!\n) {\n  partialBulkUnlinkProjectContainerRegistry(input: $input) {\n    successes {\n      purgedId\n      projectId\n      namespaceId\n    }\n    failed {\n      projectId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "094965023de37da5b0b753e62d54fc8f";

export default node;
