/**
 * @generated SignedSource<<b7a26abc0758ef286635cfbbb5920d46>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateBootstrapScriptInput = {
  script: string;
  userId: string;
};
export type ShellScriptEditModalBootstrapCreateMutation$variables = {
  input: CreateBootstrapScriptInput;
};
export type ShellScriptEditModalBootstrapCreateMutation$data = {
  readonly createBootstrapScript: {
    readonly fieldId: string;
    readonly isDefault: boolean;
  };
};
export type ShellScriptEditModalBootstrapCreateMutation = {
  response: ShellScriptEditModalBootstrapCreateMutation$data;
  variables: ShellScriptEditModalBootstrapCreateMutation$variables;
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
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "isDefault",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ShellScriptEditModalBootstrapCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScript",
        "kind": "LinkedField",
        "name": "createBootstrapScript",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/)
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
    "name": "ShellScriptEditModalBootstrapCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScript",
        "kind": "LinkedField",
        "name": "createBootstrapScript",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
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
    ]
  },
  "params": {
    "cacheID": "7d08ff1e32465be6a988a22bf117e902",
    "id": null,
    "metadata": {},
    "name": "ShellScriptEditModalBootstrapCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ShellScriptEditModalBootstrapCreateMutation(\n  $input: CreateBootstrapScriptInput!\n) {\n  createBootstrapScript(input: $input) {\n    fieldId\n    isDefault\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "25d6ed52be6a28ed1a12f46a71fa6f7e";

export default node;
