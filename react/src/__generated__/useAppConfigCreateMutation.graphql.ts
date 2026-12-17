/**
 * @generated SignedSource<<c1bc8e69c11c56ff081a4ad056bb2b0c>>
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
export type useAppConfigCreateMutation$variables = {
  input: CreateAppConfigFragmentInput;
};
export type useAppConfigCreateMutation$data = {
  readonly createAppConfigFragment: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly settings: unknown;
  };
};
export type useAppConfigCreateMutation = {
  response: useAppConfigCreateMutation$data;
  variables: useAppConfigCreateMutation$variables;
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
    "name": "useAppConfigCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useAppConfigCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "131437db722af8d03027a70530a0ce64",
    "id": null,
    "metadata": {},
    "name": "useAppConfigCreateMutation",
    "operationKind": "mutation",
    "text": "mutation useAppConfigCreateMutation(\n  $input: CreateAppConfigFragmentInput!\n) {\n  createAppConfigFragment(input: $input) {\n    id\n    entityId\n    name\n    settings\n  }\n}\n"
  }
};
})();

(node as any).hash = "ca85f5c3fca7f4944576386e8eab5c98";

export default node;
