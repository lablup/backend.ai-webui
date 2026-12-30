/**
 * @generated SignedSource<<16b6fab6fcf5b8a8f57c8c5fdfc72999>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectIngressGatewayGroupPairInput = {
  ingressGatewayGroupId: string;
  projectId: string;
};
export type IngressGatewayGroupProjectListUnlinkMutation$variables = {
  input: ProjectIngressGatewayGroupPairInput;
};
export type IngressGatewayGroupProjectListUnlinkMutation$data = {
  readonly unlinkProjectIngressGatewayGroup: {
    readonly ingressGatewayGroupId: string;
    readonly projectId: string;
  };
};
export type IngressGatewayGroupProjectListUnlinkMutation = {
  response: IngressGatewayGroupProjectListUnlinkMutation$data;
  variables: IngressGatewayGroupProjectListUnlinkMutation$variables;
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
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "ProjectIngressGatewayGroup",
    "kind": "LinkedField",
    "name": "unlinkProjectIngressGatewayGroup",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "projectId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "ingressGatewayGroupId",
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
    "name": "IngressGatewayGroupProjectListUnlinkMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayGroupProjectListUnlinkMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "bfda9b732faee1e5f07be0a2e53b4de9",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupProjectListUnlinkMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewayGroupProjectListUnlinkMutation(\n  $input: ProjectIngressGatewayGroupPairInput!\n) {\n  unlinkProjectIngressGatewayGroup(input: $input) {\n    projectId\n    ingressGatewayGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "3571e61e09954bade5052e5acf3dcf12";

export default node;
