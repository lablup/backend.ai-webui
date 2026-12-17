/**
 * @generated SignedSource<<3386549359bc392b216edd6d74541407>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ShellScriptEditModalBootstrapUnsetDefaultMutation$variables = {
  id: string;
};
export type ShellScriptEditModalBootstrapUnsetDefaultMutation$data = {
  readonly unsetDefaultBootstrapScript: {
    readonly fieldId: string;
  };
};
export type ShellScriptEditModalBootstrapUnsetDefaultMutation = {
  response: ShellScriptEditModalBootstrapUnsetDefaultMutation$data;
  variables: ShellScriptEditModalBootstrapUnsetDefaultMutation$variables;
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
    "name": "ShellScriptEditModalBootstrapUnsetDefaultMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScript",
        "kind": "LinkedField",
        "name": "unsetDefaultBootstrapScript",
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
    "name": "ShellScriptEditModalBootstrapUnsetDefaultMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScript",
        "kind": "LinkedField",
        "name": "unsetDefaultBootstrapScript",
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
    "cacheID": "36901eec873869d8fe0b15b4ba443d38",
    "id": null,
    "metadata": {},
    "name": "ShellScriptEditModalBootstrapUnsetDefaultMutation",
    "operationKind": "mutation",
    "text": "mutation ShellScriptEditModalBootstrapUnsetDefaultMutation(\n  $id: UUID!\n) {\n  unsetDefaultBootstrapScript(id: $id) {\n    fieldId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "9390aaf5e4dd024b18bb7dd61e10462e";

export default node;
