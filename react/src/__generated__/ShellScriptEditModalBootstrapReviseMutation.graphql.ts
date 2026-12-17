/**
 * @generated SignedSource<<5c7cf95e384e722d5f13aab944f34e26>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AddBootstrapScriptRevisionInput = {
  script: string;
};
export type ShellScriptEditModalBootstrapReviseMutation$variables = {
  id: string;
  input: AddBootstrapScriptRevisionInput;
};
export type ShellScriptEditModalBootstrapReviseMutation$data = {
  readonly addBootstrapScriptRevision: {
    readonly revisionNumber: number;
  };
};
export type ShellScriptEditModalBootstrapReviseMutation = {
  response: ShellScriptEditModalBootstrapReviseMutation$data;
  variables: ShellScriptEditModalBootstrapReviseMutation$variables;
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "revisionNumber",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ShellScriptEditModalBootstrapReviseMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScriptRevision",
        "kind": "LinkedField",
        "name": "addBootstrapScriptRevision",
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
    "name": "ShellScriptEditModalBootstrapReviseMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "BootstrapScriptRevision",
        "kind": "LinkedField",
        "name": "addBootstrapScriptRevision",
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
    "cacheID": "a39e1886a5717d87adcdfa2020b7d966",
    "id": null,
    "metadata": {},
    "name": "ShellScriptEditModalBootstrapReviseMutation",
    "operationKind": "mutation",
    "text": "mutation ShellScriptEditModalBootstrapReviseMutation(\n  $id: UUID!\n  $input: AddBootstrapScriptRevisionInput!\n) {\n  addBootstrapScriptRevision(id: $id, input: $input) {\n    revisionNumber\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "e9a344b898f439a04674cca47f948b61";

export default node;
