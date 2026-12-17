/**
 * @generated SignedSource<<47d93e145a8b86a11b81665ea4a5367a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type backendaiCurrentUserInfoQuery$variables = Record<PropertyKey, never>;
export type backendaiCurrentUserInfoQuery$data = {
  readonly myUser: {
    readonly email: string;
    readonly entityId: string;
    readonly fullName: string | null | undefined;
    readonly id: string;
  };
};
export type backendaiCurrentUserInfoQuery = {
  response: backendaiCurrentUserInfoQuery$data;
  variables: backendaiCurrentUserInfoQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "ClientExtension",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "email",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "fullName",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "backendaiCurrentUserInfoQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "backendaiCurrentUserInfoQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "dadcefeb99733c3c3cf9260f7b8812cb",
    "id": null,
    "metadata": {},
    "name": "backendaiCurrentUserInfoQuery",
    "operationKind": "query",
    "text": null
  }
};
})();

(node as any).hash = "0bd2265630cf4ff253b226ef619c0254";

export default node;
