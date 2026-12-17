/**
 * @generated SignedSource<<10c9977130976c393b3dc0508ac06e76>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateContainerRegistryInput = {
  registryName?: string | null | undefined;
  settings?: unknown | null | undefined;
  sslVerify?: boolean | null | undefined;
  url?: string | null | undefined;
};
export type ContainerRegistryServerModalUpdateMutation$variables = {
  id: string;
  input: UpdateContainerRegistryInput;
};
export type ContainerRegistryServerModalUpdateMutation$data = {
  readonly updateContainerRegistry: {
    readonly entityId: string;
    readonly id: string;
    readonly registryName: string;
    readonly settings: unknown;
    readonly sslVerify: boolean;
    readonly type: string;
    readonly url: string;
  };
};
export type ContainerRegistryServerModalUpdateMutation = {
  response: ContainerRegistryServerModalUpdateMutation$data;
  variables: ContainerRegistryServerModalUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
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
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "ContainerRegistry",
    "kind": "LinkedField",
    "name": "updateContainerRegistry",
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
    "name": "ContainerRegistryServerModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryServerModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "0a58c220c111f0a6f996079adb4df05c",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryServerModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryServerModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateContainerRegistryInput!\n) {\n  updateContainerRegistry(id: $id, input: $input) {\n    id\n    entityId\n    registryName\n    url\n    type\n    sslVerify\n    settings\n  }\n}\n"
  }
};
})();

(node as any).hash = "61249b4e980989232087e4756726fd58";

export default node;
