/**
 * @generated SignedSource<<de229602cc931c682c221cdb40984d65>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateCredentialInput = {
  name?: string | null | undefined;
  secret?: unknown | null | undefined;
  settings?: unknown | null | undefined;
};
export type BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation$variables = {
  id: string;
  input: UpdateCredentialInput;
};
export type BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation$data = {
  readonly updateCredential: {
    readonly id: string;
    readonly secretFields: ReadonlyArray<string>;
  };
};
export type BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation = {
  response: BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation$data;
  variables: BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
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
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "Credential",
    "kind": "LinkedField",
    "name": "updateCredential",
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
        "name": "secretFields",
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
    "name": "BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "7a606e37089b3301ec87e9323bb6d456",
    "id": null,
    "metadata": {},
    "name": "BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation",
    "operationKind": "mutation",
    "text": "mutation BAIHuggingFaceRegistrySettingModalUpdateCredentialMutation(\n  $id: UUID!\n  $input: UpdateCredentialInput!\n) {\n  updateCredential(id: $id, input: $input) {\n    id\n    secretFields\n  }\n}\n"
  }
};
})();

(node as any).hash = "7e3ad8947739aaca6569df08b10be23c";

export default node;
