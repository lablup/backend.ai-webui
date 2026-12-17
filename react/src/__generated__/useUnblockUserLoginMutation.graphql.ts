/**
 * @generated SignedSource<<e11f6d978f0257b6fd27a9c57eacfef5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useUnblockUserLoginMutation$variables = {
  id: string;
};
export type useUnblockUserLoginMutation$data = {
  readonly unblockUserLogin: {
    readonly id: string;
  };
};
export type useUnblockUserLoginMutation = {
  response: useUnblockUserLoginMutation$data;
  variables: useUnblockUserLoginMutation$variables;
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
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "unblockUserLogin",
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
    "name": "useUnblockUserLoginMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useUnblockUserLoginMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "a4ad244aa6042edc70e66691665d0170",
    "id": null,
    "metadata": {},
    "name": "useUnblockUserLoginMutation",
    "operationKind": "mutation",
    "text": "mutation useUnblockUserLoginMutation(\n  $id: UUID!\n) {\n  unblockUserLogin(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "0389553b60294d5bb2f3903f76066eec";

export default node;
