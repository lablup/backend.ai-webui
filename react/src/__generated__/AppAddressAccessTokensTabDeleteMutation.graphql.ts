/**
 * @generated SignedSource<<927bb0c49c944389ead012b5347dfee1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppAddressAccessTokensTabDeleteMutation$variables = {
  id: string;
};
export type AppAddressAccessTokensTabDeleteMutation$data = {
  readonly purgeIngressAccessToken: {
    readonly fieldId: string;
  };
};
export type AppAddressAccessTokensTabDeleteMutation = {
  response: AppAddressAccessTokensTabDeleteMutation$data;
  variables: AppAddressAccessTokensTabDeleteMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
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
      }
    ],
    "concreteType": "IngressAccessToken",
    "kind": "LinkedField",
    "name": "purgeIngressAccessToken",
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressAccessTokensTabDeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressAccessTokensTabDeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "7d5c9909cb88db839c8706d5ac72717d",
    "id": null,
    "metadata": {},
    "name": "AppAddressAccessTokensTabDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressAccessTokensTabDeleteMutation(\n  $id: UUID!\n) {\n  purgeIngressAccessToken(id: $id) {\n    fieldId\n  }\n}\n"
  }
};
})();

(node as any).hash = "62510ccbbee9b4e7d32d6434c403bcb1";

export default node;
