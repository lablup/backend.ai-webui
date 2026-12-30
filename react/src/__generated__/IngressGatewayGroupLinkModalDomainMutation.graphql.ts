/**
 * @generated SignedSource<<2a6469d654bbeba941d4f86818f9d768>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainIngressGatewayGroupPairInput = {
  domainId: string;
  ingressGatewayGroupId: string;
};
export type IngressGatewayGroupLinkModalDomainMutation$variables = {
  input: DomainIngressGatewayGroupPairInput;
};
export type IngressGatewayGroupLinkModalDomainMutation$data = {
  readonly linkDomainIngressGatewayGroup: {
    readonly domainId: string;
    readonly ingressGatewayGroupId: string;
  };
};
export type IngressGatewayGroupLinkModalDomainMutation = {
  response: IngressGatewayGroupLinkModalDomainMutation$data;
  variables: IngressGatewayGroupLinkModalDomainMutation$variables;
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
    "concreteType": "DomainIngressGatewayGroup",
    "kind": "LinkedField",
    "name": "linkDomainIngressGatewayGroup",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "domainId",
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
    "name": "IngressGatewayGroupLinkModalDomainMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayGroupLinkModalDomainMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "535f20b68cf4995525777f7cf856a027",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupLinkModalDomainMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewayGroupLinkModalDomainMutation(\n  $input: DomainIngressGatewayGroupPairInput!\n) {\n  linkDomainIngressGatewayGroup(input: $input) {\n    domainId\n    ingressGatewayGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "2f4010c680a133e394166ff2c3780ebc";

export default node;
