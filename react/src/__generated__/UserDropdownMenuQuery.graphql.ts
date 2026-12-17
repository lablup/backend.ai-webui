/**
 * @generated SignedSource<<69b970bf020c7a47ba232f9c8422158c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type UserDropdownMenuQuery$variables = Record<PropertyKey, never>;
export type UserDropdownMenuQuery$data = {
  readonly myClientIp: {
    readonly clientIp: string;
  };
  readonly myUser: {
    readonly fullName: string | null | undefined;
    readonly " $fragmentSpreads": FragmentRefs<"UserProfileSettingModalBodyFragment">;
  };
};
export type UserDropdownMenuQuery = {
  response: UserDropdownMenuQuery$data;
  variables: UserDropdownMenuQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fullName",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "concreteType": "MyClientIp",
  "kind": "LinkedField",
  "name": "myClientIp",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clientIp",
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "UserDropdownMenuQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          (v0/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "UserProfileSettingModalBodyFragment"
          }
        ],
        "storageKey": null
      },
      (v1/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "UserDropdownMenuQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          (v0/*: any*/),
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
            "name": "email",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "allowedClientIps",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "f3d4736582ef488c30f94f6632c3f979",
    "id": null,
    "metadata": {},
    "name": "UserDropdownMenuQuery",
    "operationKind": "query",
    "text": "query UserDropdownMenuQuery {\n  myUser {\n    fullName\n    ...UserProfileSettingModalBodyFragment\n    id\n  }\n  myClientIp {\n    clientIp\n  }\n}\n\nfragment UserProfileSettingModalBodyFragment on User {\n  id\n  email\n  fullName\n  allowedClientIps\n}\n"
  }
};
})();

(node as any).hash = "45bbb2834c0d8acd6fbe2b801b1fbf43";

export default node;
