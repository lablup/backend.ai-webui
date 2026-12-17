/**
 * @generated SignedSource<<e77a3b77b0e9d19b2811dcfa050cfa50>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateMyUserInput = {
  allowedClientIps?: ReadonlyArray<string> | null | undefined;
  force?: boolean | null | undefined;
  fullName?: string | null | undefined;
};
export type UserProfileSettingModalBodyUpdateUserMutation$variables = {
  input: UpdateMyUserInput;
};
export type UserProfileSettingModalBodyUpdateUserMutation$data = {
  readonly updateMyUser: {
    readonly allowedClientIps: ReadonlyArray<string> | null | undefined;
    readonly fullName: string | null | undefined;
    readonly id: string;
    readonly totp: {
      readonly activated: boolean;
    };
  };
};
export type UserProfileSettingModalBodyUpdateUserMutation = {
  response: UserProfileSettingModalBodyUpdateUserMutation$data;
  variables: UserProfileSettingModalBodyUpdateUserMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "updateMyUser",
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
        "name": "fullName",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "allowedClientIps",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "UserTotp",
        "kind": "LinkedField",
        "name": "totp",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "activated",
            "storageKey": null
          }
        ],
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
    "name": "UserProfileSettingModalBodyUpdateUserMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UserProfileSettingModalBodyUpdateUserMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "57d552f7b14c5f078f1153e747a4734b",
    "id": null,
    "metadata": {},
    "name": "UserProfileSettingModalBodyUpdateUserMutation",
    "operationKind": "mutation",
    "text": "mutation UserProfileSettingModalBodyUpdateUserMutation(\n  $input: UpdateMyUserInput!\n) {\n  updateMyUser(input: $input) {\n    id\n    fullName\n    allowedClientIps\n    totp {\n      activated\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3b5df3b1fefa8b25d1fb08826ad7017f";

export default node;
