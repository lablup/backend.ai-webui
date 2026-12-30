/**
 * @generated SignedSource<<20d8244edd36453c6d40ca4fc5365c28>>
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
  readonly purgeIngressGroup: {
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
    "concreteType": "IngressGroup",
    "kind": "LinkedField",
    "name": "purgeIngressGroup",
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
    "cacheID": "e11373ec11a6b23f2b38c52f44b8dc5b",
    "id": null,
    "metadata": {},
    "name": "IngressGroupDeleteModalMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupDeleteModalMutation(\n  $id: UUID!\n) {\n  purgeIngressGroup(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "a952c789ab4be7e0db556a81d3f2dbe6";

export default node;
