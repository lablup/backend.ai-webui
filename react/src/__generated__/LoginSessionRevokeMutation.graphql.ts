/**
 * @generated SignedSource<<5264a12d68eefb6840312ec81b14a703>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type LoginSessionRevokeMutation$variables = {
  sessionId: string;
};
export type LoginSessionRevokeMutation$data = {
  readonly revokeLoginSession: {
    readonly id: string;
  };
};
export type LoginSessionRevokeMutation = {
  response: LoginSessionRevokeMutation$data;
  variables: LoginSessionRevokeMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "sessionId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "sessionId"
      }
    ],
    "concreteType": "LoginSession",
    "kind": "LinkedField",
    "name": "revokeLoginSession",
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
    "name": "LoginSessionRevokeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "LoginSessionRevokeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "149d872670043dd5018403e13ce0573f",
    "id": null,
    "metadata": {},
    "name": "LoginSessionRevokeMutation",
    "operationKind": "mutation",
    "text": "mutation LoginSessionRevokeMutation(\n  $sessionId: UUID!\n) {\n  revokeLoginSession(id: $sessionId) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "114dc50fa1bbba542a621a02913e0fbe";

export default node;
