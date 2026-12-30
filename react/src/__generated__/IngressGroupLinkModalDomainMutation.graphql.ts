/**
 * @generated SignedSource<<385e0a27fbf2df35e51fc609831759a0>>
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
export type IngressGroupLinkModalDomainMutation$variables = {
  input: DomainIngressGatewayGroupPairInput;
};
export type IngressGroupLinkModalDomainMutation$data = {
  readonly linkDomainIngressGatewayGroup: {
    readonly domainId: string;
    readonly ingressGatewayGroupId: string;
  };
};
export type IngressGroupLinkModalDomainMutation = {
  response: IngressGroupLinkModalDomainMutation$data;
  variables: IngressGroupLinkModalDomainMutation$variables;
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
    "name": "IngressGroupLinkModalDomainMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupLinkModalDomainMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "4b08db1aea9f781b01af0bdf35c44126",
    "id": null,
    "metadata": {},
    "name": "IngressGroupLinkModalDomainMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupLinkModalDomainMutation(\n  $input: DomainIngressGatewayGroupPairInput!\n) {\n  linkDomainIngressGatewayGroup(input: $input) {\n    domainId\n    ingressGatewayGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "02aa6dcabc7a552b6487cdb01040d8d6";

export default node;
