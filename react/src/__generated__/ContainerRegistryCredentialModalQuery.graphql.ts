/**
 * @generated SignedSource<<d1cb996a9271239574d7ae9893098605>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryCredentialModalQuery$variables = {
  registryId: string;
};
export type ContainerRegistryCredentialModalQuery$data = {
  readonly containerRegistry: {
    readonly entityId: string;
    readonly registryName: string;
    readonly type: string;
  } | null | undefined;
  readonly containerRegistryTypes: ReadonlyArray<{
    readonly credentialTypes: ReadonlyArray<string>;
    readonly name: string;
  }>;
  readonly credentialTypes: ReadonlyArray<{
    readonly name: string;
    readonly secretSchema: unknown;
    readonly settingsSchema: unknown;
  }>;
};
export type ContainerRegistryCredentialModalQuery = {
  response: ContainerRegistryCredentialModalQuery$data;
  variables: ContainerRegistryCredentialModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "registryId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "registryId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "registryName",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "concreteType": "ContainerRegistryType",
  "kind": "LinkedField",
  "name": "containerRegistryTypes",
  "plural": true,
  "selections": [
    (v5/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "credentialTypes",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "concreteType": "CredentialType",
  "kind": "LinkedField",
  "name": "credentialTypes",
  "plural": true,
  "selections": [
    (v5/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "settingsSchema",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "secretSchema",
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistryCredentialModalQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ContainerRegistry",
        "kind": "LinkedField",
        "name": "containerRegistry",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/)
        ],
        "storageKey": null
      },
      (v6/*: any*/),
      (v7/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryCredentialModalQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ContainerRegistry",
        "kind": "LinkedField",
        "name": "containerRegistry",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v6/*: any*/),
      (v7/*: any*/)
    ]
  },
  "params": {
    "cacheID": "4fbf92639d9644b25e1fca67505b3fb4",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryCredentialModalQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryCredentialModalQuery(\n  $registryId: UUID!\n) {\n  containerRegistry(id: $registryId) {\n    entityId\n    registryName\n    type\n    id\n  }\n  containerRegistryTypes {\n    name\n    credentialTypes\n  }\n  credentialTypes {\n    name\n    settingsSchema\n    secretSchema\n  }\n}\n"
  }
};
})();

(node as any).hash = "943e9fbe4396226004b27cf9b00e1ebc";

export default node;
