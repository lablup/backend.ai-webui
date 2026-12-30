/**
 * @generated SignedSource<<39efd28907ef65f5535d9a4455411830>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ingressTokenFetchPurgeMutation$variables = {
  id: string;
};
export type ingressTokenFetchPurgeMutation$data = {
  readonly purgeIngressAccessToken: {
    readonly fieldId: string;
  };
};
export type ingressTokenFetchPurgeMutation = {
  response: ingressTokenFetchPurgeMutation$data;
  variables: ingressTokenFetchPurgeMutation$variables;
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
    "name": "ingressTokenFetchPurgeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ingressTokenFetchPurgeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "7b8df1e4d8784b25dfdf496c9364e368",
    "id": null,
    "metadata": {},
    "name": "ingressTokenFetchPurgeMutation",
    "operationKind": "mutation",
    "text": "mutation ingressTokenFetchPurgeMutation(\n  $id: UUID!\n) {\n  purgeIngressAccessToken(id: $id) {\n    fieldId\n  }\n}\n"
  }
};
})();

(node as any).hash = "7fa9924c3950e2356991e08d25736539";

export default node;
