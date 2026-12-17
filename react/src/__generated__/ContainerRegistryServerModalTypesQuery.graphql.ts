/**
 * @generated SignedSource<<9b4904872c322dc4113b618a2d54ed86>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryServerModalTypesQuery$variables = Record<PropertyKey, never>;
export type ContainerRegistryServerModalTypesQuery$data = {
  readonly containerRegistryTypes: ReadonlyArray<{
    readonly name: string;
  }>;
};
export type ContainerRegistryServerModalTypesQuery = {
  response: ContainerRegistryServerModalTypesQuery$data;
  variables: ContainerRegistryServerModalTypesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "ContainerRegistryType",
    "kind": "LinkedField",
    "name": "containerRegistryTypes",
    "plural": true,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "name",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistryServerModalTypesQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ContainerRegistryServerModalTypesQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "1d6b5dc3fe4db07924b068e6af358d8a",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryServerModalTypesQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryServerModalTypesQuery {\n  containerRegistryTypes {\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "34ff7391ae1947d1205456b20675f118";

export default node;
