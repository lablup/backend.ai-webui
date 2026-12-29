/**
 * @generated SignedSource<<edcf392b9a2248b03b9b97ca78493b3e>>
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
export type appConfigUpdateMutation$variables = {
  id: string;
  input: UpdateAppConfigFragmentInput;
};
export type appConfigUpdateMutation$data = {
  readonly updateAppConfigFragment: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly settings: unknown;
  };
};
export type appConfigUpdateMutation = {
  response: appConfigUpdateMutation$data;
  variables: appConfigUpdateMutation$variables;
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
    "name": "appConfigUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "appConfigUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "49db8d375a1b325849d0c68a6b5d2734",
    "id": null,
    "metadata": {},
    "name": "appConfigUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation appConfigUpdateMutation(\n  $id: UUID!\n  $input: UpdateAppConfigFragmentInput!\n) {\n  updateAppConfigFragment(id: $id, input: $input) {\n    id\n    entityId\n    name\n    settings\n  }\n}\n"
  }
};
})();

(node as any).hash = "6593182534606ec65888e10c7f2b2bd2";

export default node;
