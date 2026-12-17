/**
 * @generated SignedSource<<c6b121112532446e415c13932c27bd7f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateAppConfigFragmentInput = {
  set?: unknown | null | undefined;
  settings?: unknown | null | undefined;
  unset?: ReadonlyArray<string> | null | undefined;
};
export type useAppConfigUpdateMutation$variables = {
  id: string;
  input: UpdateAppConfigFragmentInput;
};
export type useAppConfigUpdateMutation$data = {
  readonly updateAppConfigFragment: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly settings: unknown;
  };
};
export type useAppConfigUpdateMutation = {
  response: useAppConfigUpdateMutation$data;
  variables: useAppConfigUpdateMutation$variables;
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
    "concreteType": "AppConfigFragment",
    "kind": "LinkedField",
    "name": "updateAppConfigFragment",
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
        "name": "name",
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
    "name": "useAppConfigUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useAppConfigUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "2dd4de8bf6f8216487b8c59bf3b386ec",
    "id": null,
    "metadata": {},
    "name": "useAppConfigUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation useAppConfigUpdateMutation(\n  $id: UUID!\n  $input: UpdateAppConfigFragmentInput!\n) {\n  updateAppConfigFragment(id: $id, input: $input) {\n    id\n    entityId\n    name\n    settings\n  }\n}\n"
  }
};
})();

(node as any).hash = "cdf5de30866024e41afc98ef0a2f8a9f";

export default node;
