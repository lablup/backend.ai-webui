/**
 * @generated SignedSource<<9fbbe296477c3a4aaad55294ab0ce4ee>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateAppConfigFragmentInput = {
  definitionId?: string | null | undefined;
  name?: string | null | undefined;
  scope: AppConfigFragmentScope;
  settings: unknown;
};
export type AppConfigFragmentScope = {
  domainId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type appConfigCreateMutation$variables = {
  input: CreateAppConfigFragmentInput;
};
export type appConfigCreateMutation$data = {
  readonly createAppConfigFragment: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly settings: unknown;
  };
};
export type appConfigCreateMutation = {
  response: appConfigCreateMutation$data;
  variables: appConfigCreateMutation$variables;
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
    "name": "createAppConfigFragment",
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
    "name": "appConfigCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "appConfigCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "592a6ab2074b8be05875e20efcdcbc8f",
    "id": null,
    "metadata": {},
    "name": "appConfigCreateMutation",
    "operationKind": "mutation",
    "text": "mutation appConfigCreateMutation(\n  $input: CreateAppConfigFragmentInput!\n) {\n  createAppConfigFragment(input: $input) {\n    id\n    entityId\n    name\n    settings\n  }\n}\n"
  }
};
})();

(node as any).hash = "9b97077e7f83b8aa118e336b17b7ba4e";

export default node;
