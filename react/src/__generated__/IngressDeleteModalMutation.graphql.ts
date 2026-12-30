/**
 * @generated SignedSource<<de6857ac92f2a70accd4878e3c97f74e>>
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
  readonly purgeIngressGateway: {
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
    "cacheID": "3c76a9c6160ff724364230cbaa76e1c3",
    "id": null,
    "metadata": {},
    "name": "IngressDeleteModalMutation",
    "operationKind": "mutation",
    "text": "mutation IngressDeleteModalMutation(\n  $id: UUID!\n) {\n  purgeIngressGateway(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "d56e89cd24d6c57546c29242a2d9b2d5";

export default node;
