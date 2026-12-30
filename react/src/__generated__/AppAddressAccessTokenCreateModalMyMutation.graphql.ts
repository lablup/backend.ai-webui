/**
 * @generated SignedSource<<c280c7a49fa0e98a443f087f01c5ab50>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateIngressAccessTokenInput = {
  expiresAt?: string | null | undefined;
};
export type AppAddressAccessTokenCreateModalMyMutation$variables = {
  ingressId: string;
  input: CreateIngressAccessTokenInput;
};
export type AppAddressAccessTokenCreateModalMyMutation$data = {
  readonly createMyIngressAccessToken: {
    readonly accessToken: {
      readonly expiresAt: string | null | undefined;
      readonly fieldId: string;
    };
    readonly token: string;
  };
};
export type AppAddressAccessTokenCreateModalMyMutation = {
  response: AppAddressAccessTokenCreateModalMyMutation$data;
  variables: AppAddressAccessTokenCreateModalMyMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ingressId"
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
        "name": "ingressId",
        "variableName": "ingressId"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "CreateIngressAccessTokenPayload",
    "kind": "LinkedField",
    "name": "createMyIngressAccessToken",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "token",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "IngressAccessToken",
        "kind": "LinkedField",
        "name": "accessToken",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "fieldId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "expiresAt",
            "storageKey": null
          }
        ],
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
    "name": "AppAddressAccessTokenCreateModalMyMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressAccessTokenCreateModalMyMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "74a02c7b695a1a8b4283b5c0c49afc89",
    "id": null,
    "metadata": {},
    "name": "AppAddressAccessTokenCreateModalMyMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressAccessTokenCreateModalMyMutation(\n  $ingressId: UUID!\n  $input: CreateIngressAccessTokenInput!\n) {\n  createMyIngressAccessToken(ingressId: $ingressId, input: $input) {\n    token\n    accessToken {\n      fieldId\n      expiresAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "33376482af6fa329a7fc826e4005344a";

export default node;
