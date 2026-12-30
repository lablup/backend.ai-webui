/**
 * @generated SignedSource<<76774b190cb94c06319fe89f7ff9fc02>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupDeleteModalMutation$variables = {
  id: string;
};
export type IngressGatewayGroupDeleteModalMutation$data = {
  readonly purgeIngressGatewayGroup: {
    readonly id: string;
  };
};
export type IngressGatewayGroupDeleteModalMutation = {
  response: IngressGatewayGroupDeleteModalMutation$data;
  variables: IngressGatewayGroupDeleteModalMutation$variables;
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
    "name": "IngressGatewayGroupDeleteModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayGroupDeleteModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "36ba3c087ae6a8eefa99cf106ffaa847",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupDeleteModalMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewayGroupDeleteModalMutation(\n  $id: UUID!\n) {\n  purgeIngressGatewayGroup(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "8e4d3ff997999b6c409233744d72d32c";

export default node;
