/**
 * @generated SignedSource<<fd9d488f1b6b208782fcdcc37108a64b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ShellScriptEditModalBootstrapSwitchDefaultMutation$variables = {
  id: string;
};
export type ShellScriptEditModalBootstrapSwitchDefaultMutation$data = {
  readonly switchDefaultBootstrapScript: {
    readonly fieldId: string;
    readonly isDefault: boolean;
  };
};
export type ShellScriptEditModalBootstrapSwitchDefaultMutation = {
  response: ShellScriptEditModalBootstrapSwitchDefaultMutation$data;
  variables: ShellScriptEditModalBootstrapSwitchDefaultMutation$variables;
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
    "name": "ShellScriptEditModalBootstrapSwitchDefaultMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScript",
        "kind": "LinkedField",
        "name": "switchDefaultBootstrapScript",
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
    "name": "ShellScriptEditModalBootstrapSwitchDefaultMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScript",
        "kind": "LinkedField",
        "name": "switchDefaultBootstrapScript",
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
    "cacheID": "70f3f01a19ff61b81e6201cb5dad1c20",
    "id": null,
    "metadata": {},
    "name": "ShellScriptEditModalBootstrapSwitchDefaultMutation",
    "operationKind": "mutation",
    "text": "mutation ShellScriptEditModalBootstrapSwitchDefaultMutation(\n  $id: UUID!\n) {\n  switchDefaultBootstrapScript(id: $id) {\n    fieldId\n    isDefault\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "1416895133d239a1c9e0cae124dc1e8c";

export default node;
