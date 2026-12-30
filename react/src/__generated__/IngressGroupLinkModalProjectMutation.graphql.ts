/**
 * @generated SignedSource<<b346570abb2df5baa9ffa8d1d46e6962>>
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
export type IngressGroupLinkModalProjectMutation$variables = {
  input: ProjectIngressGatewayGroupPairInput;
};
export type IngressGroupLinkModalProjectMutation$data = {
  readonly linkProjectIngressGatewayGroup: {
    readonly ingressGatewayGroupId: string;
    readonly projectId: string;
  };
};
export type IngressGroupLinkModalProjectMutation = {
  response: IngressGroupLinkModalProjectMutation$data;
  variables: IngressGroupLinkModalProjectMutation$variables;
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
    "name": "IngressGroupLinkModalProjectMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupLinkModalProjectMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ba51b757183902a17634fbae39bb4edc",
    "id": null,
    "metadata": {},
    "name": "IngressGroupLinkModalProjectMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupLinkModalProjectMutation(\n  $input: ProjectIngressGatewayGroupPairInput!\n) {\n  linkProjectIngressGatewayGroup(input: $input) {\n    projectId\n    ingressGatewayGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "d9d73e543de5226c714c320ea5e80a1e";

export default node;
