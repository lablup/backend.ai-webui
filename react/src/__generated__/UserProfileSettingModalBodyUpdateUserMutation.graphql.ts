/**
 * @generated SignedSource<<f362b73fe68ee8d81d3c6a3c16814e4e>>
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
    "cacheID": "e1c08d8ced378aca5e24b86e84bee790",
    "id": null,
    "metadata": {},
    "name": "UserProfileSettingModalBodyUpdateUserMutation",
    "operationKind": "mutation",
    "text": "mutation UserProfileSettingModalBodyUpdateUserMutation(\n  $input: UpdateMyUserInput!\n) {\n  updateMyUser(input: $input) {\n    id\n    fullName\n    allowedClientIps\n  }\n}\n"
  }
};
})();

(node as any).hash = "1e45f8d387aab4f1fa002bcad679f6f1";

export default node;
