/**
 * @generated SignedSource<<c5f38bb13669853b211da951dc06fcb1>>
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
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGroupDeleteModalMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "purgeIngressGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupDeleteModalMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "purgeIngressGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "filters": null,
            "handle": "deleteRecord",
            "key": "",
            "kind": "ScalarHandle",
            "name": "id"
          }
        ],
        "storageKey": null
      }
    ]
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

(node as any).hash = "9bb1045fd31745c626df43060d87dd39";

export default node;
