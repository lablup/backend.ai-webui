/**
 * @generated SignedSource<<7045dcae0dd85ba60e8f11c6725eea44>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressDeleteModalMutation$variables = {
  id: string;
};
export type IngressDeleteModalMutation$data = {
  readonly purgeIngress: {
    readonly id: string;
  };
};
export type IngressDeleteModalMutation = {
  response: IngressDeleteModalMutation$data;
  variables: IngressDeleteModalMutation$variables;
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
    "concreteType": "Ingress",
    "kind": "LinkedField",
    "name": "purgeIngress",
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
    "name": "IngressDeleteModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressDeleteModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "b131a825e7ecc22a415c8b657dd9218c",
    "id": null,
    "metadata": {},
    "name": "IngressDeleteModalMutation",
    "operationKind": "mutation",
    "text": "mutation IngressDeleteModalMutation(\n  $id: UUID!\n) {\n  purgeIngress(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "a4695c12bae7b0c9a5ce2b20392d3659";

export default node;
