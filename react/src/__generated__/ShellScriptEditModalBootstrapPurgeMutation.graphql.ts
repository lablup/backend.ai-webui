/**
 * @generated SignedSource<<0cb6fd17a4eafe0c3565b2d66d196c02>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ShellScriptEditModalBootstrapPurgeMutation$variables = {
  id: string;
};
export type ShellScriptEditModalBootstrapPurgeMutation$data = {
  readonly purgeBootstrapScript: {
    readonly fieldId: string;
  };
};
export type ShellScriptEditModalBootstrapPurgeMutation = {
  response: ShellScriptEditModalBootstrapPurgeMutation$data;
  variables: ShellScriptEditModalBootstrapPurgeMutation$variables;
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
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ShellScriptEditModalBootstrapPurgeMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScript",
        "kind": "LinkedField",
        "name": "purgeBootstrapScript",
        "plural": false,
        "selections": [
          (v2/*: any*/)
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
    "name": "ShellScriptEditModalBootstrapPurgeMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScript",
        "kind": "LinkedField",
        "name": "purgeBootstrapScript",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
    "cacheID": "23f86195824273b1a2f04f651eb93574",
    "id": null,
    "metadata": {},
    "name": "ShellScriptEditModalBootstrapPurgeMutation",
    "operationKind": "mutation",
    "text": "mutation ShellScriptEditModalBootstrapPurgeMutation(\n  $id: UUID!\n) {\n  purgeBootstrapScript(id: $id) {\n    fieldId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "f7f3a919da0f60fe405b6366a36e7935";

export default node;
