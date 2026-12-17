/**
 * @generated SignedSource<<14c785d03a59833bc4d95061e7255c69>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ModelCardSelectValueQuery$variables = {
  id: string;
};
export type ModelCardSelectValueQuery$data = {
  readonly modelCard: {
    readonly id: string;
    readonly name: string;
    readonly title: string | null | undefined;
    readonly vfolderId: string;
  } | null | undefined;
};
export type ModelCardSelectValueQuery = {
  response: ModelCardSelectValueQuery$data;
  variables: ModelCardSelectValueQuery$variables;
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
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "ModelCard",
    "kind": "LinkedField",
    "name": "modelCard",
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
        "name": "name",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "vfolderId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "title",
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
    "name": "ModelCardSelectValueQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ModelCardSelectValueQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "5ed53cf219163434db931a66a80ca07c",
    "id": null,
    "metadata": {},
    "name": "ModelCardSelectValueQuery",
    "operationKind": "query",
    "text": "query ModelCardSelectValueQuery(\n  $id: UUID!\n) {\n  modelCard(id: $id) {\n    id\n    name\n    vfolderId\n    title\n  }\n}\n"
  }
};
})();

(node as any).hash = "df6e5bc719c191ba1a38946bc95170f7";

export default node;
