/**
 * @generated SignedSource<<582f5007ec597d7de1aca210e5b2af1a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAutoScalingCardDeleteMutation$variables = {
  id: string;
};
export type DeploymentAutoScalingCardDeleteMutation$data = {
  readonly purgeDeploymentAutoScalingRule: {
    readonly id: string;
  };
};
export type DeploymentAutoScalingCardDeleteMutation = {
  response: DeploymentAutoScalingCardDeleteMutation$data;
  variables: DeploymentAutoScalingCardDeleteMutation$variables;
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
    "concreteType": "DeploymentAutoScalingRule",
    "kind": "LinkedField",
    "name": "purgeDeploymentAutoScalingRule",
    "plural": false,
    "selections": [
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAutoScalingCardDeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAutoScalingCardDeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "eeacbbb24c6413308fa82c356da271ea",
    "id": null,
    "metadata": {},
    "name": "DeploymentAutoScalingCardDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentAutoScalingCardDeleteMutation(\n  $id: UUID!\n) {\n  purgeDeploymentAutoScalingRule(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "bcf343fe80b39165fe4198fdfadabd01";

export default node;
