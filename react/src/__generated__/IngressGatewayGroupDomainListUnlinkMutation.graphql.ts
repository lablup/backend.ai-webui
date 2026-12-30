/**
 * @generated SignedSource<<66c07e71c31cd8a03c30fb52be99c3f8>>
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
export type IngressGatewayGroupDomainListUnlinkMutation$variables = {
  input: DomainIngressGatewayGroupPairInput;
};
export type IngressGatewayGroupDomainListUnlinkMutation$data = {
  readonly unlinkDomainIngressGatewayGroup: {
    readonly domainId: string;
    readonly ingressGatewayGroupId: string;
  };
};
export type IngressGatewayGroupDomainListUnlinkMutation = {
  response: IngressGatewayGroupDomainListUnlinkMutation$data;
  variables: IngressGatewayGroupDomainListUnlinkMutation$variables;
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
    "name": "unlinkDomainIngressGatewayGroup",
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
    "name": "IngressGatewayGroupDomainListUnlinkMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayGroupDomainListUnlinkMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "d93316947c205d7849374b84463d7a7f",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupDomainListUnlinkMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewayGroupDomainListUnlinkMutation(\n  $input: DomainIngressGatewayGroupPairInput!\n) {\n  unlinkDomainIngressGatewayGroup(input: $input) {\n    domainId\n    ingressGatewayGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "7a41b81e0c2534bb2feb08cbd5359efe";

export default node;
