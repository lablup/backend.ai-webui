/**
 * @generated SignedSource<<d9c8ece68704e1469cc9738ad4d71db1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateCredentialInput = {
  name: string;
  scope?: CredentialScope | null | undefined;
  secret: unknown;
  settings?: unknown | null | undefined;
  type: string;
};
export type CredentialScope = {
  domainId?: string | null | undefined;
  projectId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type BAIHuggingFaceRegistrySettingModalCreateCredentialMutation$variables = {
  input: CreateCredentialInput;
};
export type BAIHuggingFaceRegistrySettingModalCreateCredentialMutation$data = {
  readonly createCredential: {
    readonly entityId: string;
    readonly id: string;
    readonly secretFields: ReadonlyArray<string>;
  };
};
export type BAIHuggingFaceRegistrySettingModalCreateCredentialMutation = {
  response: BAIHuggingFaceRegistrySettingModalCreateCredentialMutation$data;
  variables: BAIHuggingFaceRegistrySettingModalCreateCredentialMutation$variables;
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
    "concreteType": "Credential",
    "kind": "LinkedField",
    "name": "createCredential",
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
    "name": "BAIHuggingFaceRegistrySettingModalCreateCredentialMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIHuggingFaceRegistrySettingModalCreateCredentialMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "01dd1e9d1e602212ada601c1f08eee8d",
    "id": null,
    "metadata": {},
    "name": "BAIHuggingFaceRegistrySettingModalCreateCredentialMutation",
    "operationKind": "mutation",
    "text": "mutation BAIHuggingFaceRegistrySettingModalCreateCredentialMutation(\n  $input: CreateCredentialInput!\n) {\n  createCredential(input: $input) {\n    id\n    entityId\n    secretFields\n  }\n}\n"
  }
};
})();

(node as any).hash = "73e5d0ba993417270fa1788110764f36";

export default node;
