/**
 * @generated SignedSource<<f4d8fc9695f9976bb5714f9e6ed78f2e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayDeleteModalMutation$variables = {
  id: string;
};
export type IngressGatewayDeleteModalMutation$data = {
  readonly purgeIngressGateway: {
    readonly id: string;
  };
};
export type IngressGatewayDeleteModalMutation = {
  response: IngressGatewayDeleteModalMutation$data;
  variables: IngressGatewayDeleteModalMutation$variables;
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
    "concreteType": "IngressGateway",
    "kind": "LinkedField",
    "name": "purgeIngressGateway",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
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
    "name": "IngressGatewayDeleteModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayDeleteModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "01c4abd6e2bd3b4255829669d0171168",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayDeleteModalMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewayDeleteModalMutation(\n  $id: UUID!\n) {\n  purgeIngressGateway(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "5a637f98778bff953239fbb79a46a170";

export default node;
