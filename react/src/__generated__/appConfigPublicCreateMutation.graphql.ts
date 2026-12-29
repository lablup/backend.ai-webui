/**
 * @generated SignedSource<<f0ba1e1ca498fc4b5c6bd1296abb6265>>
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
export type appConfigPublicCreateMutation$variables = {
  input: AdminCreateAppConfigFragmentInput;
};
export type appConfigPublicCreateMutation$data = {
  readonly adminCreateAppConfigFragment: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly settings: unknown;
  };
};
export type appConfigPublicCreateMutation = {
  response: appConfigPublicCreateMutation$data;
  variables: appConfigPublicCreateMutation$variables;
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
    "name": "appConfigPublicCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "appConfigPublicCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "839be48d22e59d2c80abe4b836b7a110",
    "id": null,
    "metadata": {},
    "name": "appConfigPublicCreateMutation",
    "operationKind": "mutation",
    "text": "mutation appConfigPublicCreateMutation(\n  $input: AdminCreateAppConfigFragmentInput!\n) {\n  adminCreateAppConfigFragment(input: $input) {\n    id\n    entityId\n    name\n    settings\n  }\n}\n"
  }
};
})();

(node as any).hash = "091bf1a34add8f32872ac7a6308cb33f";

export default node;
