/**
 * @generated SignedSource<<a7dce2f850b700c4ac51c3f494ccb7f0>>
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
export type IngressGatewayGroupLinkModalProjectMutation$variables = {
  input: ProjectIngressGatewayGroupPairInput;
};
export type IngressGatewayGroupLinkModalProjectMutation$data = {
  readonly linkProjectIngressGatewayGroup: {
    readonly ingressGatewayGroupId: string;
    readonly projectId: string;
  };
};
export type IngressGatewayGroupLinkModalProjectMutation = {
  response: IngressGatewayGroupLinkModalProjectMutation$data;
  variables: IngressGatewayGroupLinkModalProjectMutation$variables;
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
    "name": "linkProjectIngressGatewayGroup",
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
    "name": "IngressGatewayGroupLinkModalProjectMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayGroupLinkModalProjectMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "935c2b938eea9145d301cc30ff73594c",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupLinkModalProjectMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewayGroupLinkModalProjectMutation(\n  $input: ProjectIngressGatewayGroupPairInput!\n) {\n  linkProjectIngressGatewayGroup(input: $input) {\n    projectId\n    ingressGatewayGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "0d8c450990a486e909cdf4a770082183";

export default node;
