/**
 * @generated SignedSource<<cca06cb6cebda5fdba0840c2e639b301>>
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
export type AppAddressAccessTokenCreateModalMutation$variables = {
  ingressId: string;
  input: CreateIngressAccessTokenInput;
};
export type AppAddressAccessTokenCreateModalMutation$data = {
  readonly createIngressAccessToken: {
    readonly accessToken: {
      readonly expiresAt: string | null | undefined;
      readonly fieldId: string;
    };
    readonly token: string;
  };
};
export type AppAddressAccessTokenCreateModalMutation = {
  response: AppAddressAccessTokenCreateModalMutation$data;
  variables: AppAddressAccessTokenCreateModalMutation$variables;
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
    "name": "createIngressAccessToken",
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
    "name": "AppAddressAccessTokenCreateModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressAccessTokenCreateModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "e40417f68f152e4ec17b657e52dab5b7",
    "id": null,
    "metadata": {},
    "name": "AppAddressAccessTokenCreateModalMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressAccessTokenCreateModalMutation(\n  $ingressId: UUID!\n  $input: CreateIngressAccessTokenInput!\n) {\n  createIngressAccessToken(ingressId: $ingressId, input: $input) {\n    token\n    accessToken {\n      fieldId\n      expiresAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "db5af9912ff50bde972afef10c0ab763";

export default node;
