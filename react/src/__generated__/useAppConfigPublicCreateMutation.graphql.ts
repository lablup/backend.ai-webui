/**
 * @generated SignedSource<<74a553d4d628db280ec6aa16418b26a0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminCreateAppConfigFragmentInput = {
  definitionId?: string | null | undefined;
  name?: string | null | undefined;
  settings: unknown;
};
export type useAppConfigPublicCreateMutation$variables = {
  input: AdminCreateAppConfigFragmentInput;
};
export type useAppConfigPublicCreateMutation$data = {
  readonly adminCreateAppConfigFragment: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly settings: unknown;
  };
};
export type useAppConfigPublicCreateMutation = {
  response: useAppConfigPublicCreateMutation$data;
  variables: useAppConfigPublicCreateMutation$variables;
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
    "concreteType": "AppConfigFragment",
    "kind": "LinkedField",
    "name": "adminCreateAppConfigFragment",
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
    "name": "useAppConfigPublicCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useAppConfigPublicCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "f83224293176d6bfcb4f5da56a5a130a",
    "id": null,
    "metadata": {},
    "name": "useAppConfigPublicCreateMutation",
    "operationKind": "mutation",
    "text": "mutation useAppConfigPublicCreateMutation(\n  $input: AdminCreateAppConfigFragmentInput!\n) {\n  adminCreateAppConfigFragment(input: $input) {\n    id\n    entityId\n    name\n    settings\n  }\n}\n"
  }
};
})();

(node as any).hash = "e095b6046887b2e860b8a7859aee4122";

export default node;
