/**
 * @generated SignedSource<<c1d39aecc15ca3559d25136df398da57>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGroupDeleteModalMutation$variables = {
  id: string;
};
export type IngressGroupDeleteModalMutation$data = {
  readonly purgeIngressGatewayGroup: {
    readonly id: string;
  };
};
export type IngressGroupDeleteModalMutation = {
  response: IngressGroupDeleteModalMutation$data;
  variables: IngressGroupDeleteModalMutation$variables;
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
    "concreteType": "IngressGatewayGroup",
    "kind": "LinkedField",
    "name": "purgeIngressGatewayGroup",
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
    "name": "IngressGroupDeleteModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupDeleteModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "16641642b10c793c1e9241c6be5a0a6c",
    "id": null,
    "metadata": {},
    "name": "IngressGroupDeleteModalMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupDeleteModalMutation(\n  $id: UUID!\n) {\n  purgeIngressGatewayGroup(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "2ff846359a955fee313969cef880383a";

export default node;
