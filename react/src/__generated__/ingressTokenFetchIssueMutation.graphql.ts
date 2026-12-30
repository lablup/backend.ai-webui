/**
 * @generated SignedSource<<6fdc53003b32d9c17fcb2392d4b5ff47>>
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
export type ingressTokenFetchIssueMutation$variables = {
  ingressId: string;
  input: CreateIngressAccessTokenInput;
};
export type ingressTokenFetchIssueMutation$data = {
  readonly createMyIngressAccessToken: {
    readonly accessToken: {
      readonly fieldId: string;
    };
    readonly token: string;
  };
};
export type ingressTokenFetchIssueMutation = {
  response: ingressTokenFetchIssueMutation$data;
  variables: ingressTokenFetchIssueMutation$variables;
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
    "name": "ingressTokenFetchIssueMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ingressTokenFetchIssueMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "556e20a33f923dcdfcef2557e66aa757",
    "id": null,
    "metadata": {},
    "name": "ingressTokenFetchIssueMutation",
    "operationKind": "mutation",
    "text": "mutation ingressTokenFetchIssueMutation(\n  $ingressId: UUID!\n  $input: CreateIngressAccessTokenInput!\n) {\n  createMyIngressAccessToken(ingressId: $ingressId, input: $input) {\n    token\n    accessToken {\n      fieldId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ccd703a315dbf4c4116abe525d7f3ecf";

export default node;
