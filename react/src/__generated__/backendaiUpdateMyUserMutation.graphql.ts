/**
 * @generated SignedSource<<7b73e06ae53d08cd57d74b812810b522>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateMyUserInput = {
  allowedClientIps?: ReadonlyArray<string> | null | undefined;
  force?: boolean | null | undefined;
  fullName?: string | null | undefined;
};
export type backendaiUpdateMyUserMutation$variables = {
  input: UpdateMyUserInput;
};
export type backendaiUpdateMyUserMutation$data = {
  readonly updateMyUser: {
    readonly fullName: string | null | undefined;
    readonly id: string;
  };
};
export type backendaiUpdateMyUserMutation = {
  response: backendaiUpdateMyUserMutation$data;
  variables: backendaiUpdateMyUserMutation$variables;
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
    "kind": "ClientExtension",
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "kind": "Variable",
            "name": "input",
            "variableName": "input"
          }
        ],
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "updateMyUser",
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
            "name": "fullName",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "backendaiUpdateMyUserMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "backendaiUpdateMyUserMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "6b456c09abf57cb7c0b5cb03e9e11bae",
    "id": null,
    "metadata": {},
    "name": "backendaiUpdateMyUserMutation",
    "operationKind": "mutation",
    "text": null
  }
};
})();

(node as any).hash = "9c2047456584910bd93851e0b2ba4be2";

export default node;
