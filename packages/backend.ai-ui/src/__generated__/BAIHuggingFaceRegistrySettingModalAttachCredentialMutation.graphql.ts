/**
 * @generated SignedSource<<bd8f99b3579778ed90a87150c63b499a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateArtifactRegistryInput = {
  credentialId?: string | null | undefined;
  name?: string | null | undefined;
  settings?: unknown | null | undefined;
  url?: string | null | undefined;
};
export type BAIHuggingFaceRegistrySettingModalAttachCredentialMutation$variables = {
  id: string;
  input: UpdateArtifactRegistryInput;
};
export type BAIHuggingFaceRegistrySettingModalAttachCredentialMutation$data = {
  readonly updateArtifactRegistry: {
    readonly credential: {
      readonly entityId: string;
      readonly id: string;
      readonly secretFields: ReadonlyArray<string>;
    } | null | undefined;
    readonly credentialId: string | null | undefined;
    readonly id: string;
  };
};
export type BAIHuggingFaceRegistrySettingModalAttachCredentialMutation = {
  response: BAIHuggingFaceRegistrySettingModalAttachCredentialMutation$data;
  variables: BAIHuggingFaceRegistrySettingModalAttachCredentialMutation$variables;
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
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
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
    "concreteType": "ArtifactRegistry",
    "kind": "LinkedField",
    "name": "updateArtifactRegistry",
    "plural": false,
    "selections": [
      (v1/*: any*/),
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "credentialId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "Credential",
        "kind": "LinkedField",
        "name": "credential",
        "plural": false,
        "selections": [
          (v1/*: any*/),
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
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIHuggingFaceRegistrySettingModalAttachCredentialMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIHuggingFaceRegistrySettingModalAttachCredentialMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "6f786d070f908aff3b54bc2100b50e76",
    "id": null,
    "metadata": {},
    "name": "BAIHuggingFaceRegistrySettingModalAttachCredentialMutation",
    "operationKind": "mutation",
    "text": "mutation BAIHuggingFaceRegistrySettingModalAttachCredentialMutation(\n  $id: UUID!\n  $input: UpdateArtifactRegistryInput!\n) {\n  updateArtifactRegistry(id: $id, input: $input) {\n    id\n    credentialId\n    credential {\n      id\n      entityId\n      secretFields\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fe2257e51c8162c630deb41d2d156eab";

export default node;
