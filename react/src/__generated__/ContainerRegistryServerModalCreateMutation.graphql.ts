/**
 * @generated SignedSource<<3b9ae131343ee02878211500d23d4663>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateContainerRegistryInput = {
  registryName: string;
  settings?: unknown | null | undefined;
  sslVerify?: boolean | null | undefined;
  type: string;
  url: string;
};
export type ContainerRegistryServerModalCreateMutation$variables = {
  input: CreateContainerRegistryInput;
};
export type ContainerRegistryServerModalCreateMutation$data = {
  readonly adminCreateContainerRegistry: {
    readonly entityId: string;
    readonly id: string;
    readonly registryName: string;
    readonly type: string;
    readonly url: string;
  };
};
export type ContainerRegistryServerModalCreateMutation = {
  response: ContainerRegistryServerModalCreateMutation$data;
  variables: ContainerRegistryServerModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "ContainerRegistry",
    "kind": "LinkedField",
    "name": "adminCreateContainerRegistry",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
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
    "name": "ContainerRegistryServerModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryServerModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "cd12a3180944a37801a4a50a56e17b2e",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryServerModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryServerModalCreateMutation(\n  $input: CreateContainerRegistryInput!\n) {\n  adminCreateContainerRegistry(input: $input) {\n    id\n    entityId\n    registryName\n    url\n    type\n  }\n}\n"
  }
};
})();

(node as any).hash = "4ac5b1f6e5d952d1fecf91d2f741588f";

export default node;
