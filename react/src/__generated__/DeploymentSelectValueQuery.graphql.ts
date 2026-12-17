/**
 * @generated SignedSource<<bbcf6b251c4b00255a356c773e254a91>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentSelectValueQuery$variables = {
  deploymentId: string;
};
export type DeploymentSelectValueQuery$data = {
  readonly deployment: {
    readonly id: string;
    readonly name: string;
    readonly projectId: string;
  } | null | undefined;
};
export type DeploymentSelectValueQuery = {
  response: DeploymentSelectValueQuery$data;
  variables: DeploymentSelectValueQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "deploymentId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "deploymentId"
      }
    ],
    "concreteType": "Deployment",
    "kind": "LinkedField",
    "name": "deployment",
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
        "name": "projectId",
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
    "name": "DeploymentSelectValueQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentSelectValueQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "aec906ed6ce4de9610d867c38c8db6de",
    "id": null,
    "metadata": {},
    "name": "DeploymentSelectValueQuery",
    "operationKind": "query",
    "text": "query DeploymentSelectValueQuery(\n  $deploymentId: UUID!\n) {\n  deployment(id: $deploymentId) {\n    id\n    name\n    projectId\n  }\n}\n"
  }
};
})();

(node as any).hash = "4307cb6593a96474acc72a8d73af9a78";

export default node;
