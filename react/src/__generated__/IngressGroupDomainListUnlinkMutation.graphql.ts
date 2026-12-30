/**
 * @generated SignedSource<<3b60d44758f8fb32af7cbe695e73d07c>>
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
export type IngressGroupDomainListUnlinkMutation$variables = {
  input: DomainIngressGatewayGroupPairInput;
};
export type IngressGroupDomainListUnlinkMutation$data = {
  readonly unlinkDomainIngressGatewayGroup: {
    readonly domainId: string;
    readonly ingressGatewayGroupId: string;
  };
};
export type IngressGroupDomainListUnlinkMutation = {
  response: IngressGroupDomainListUnlinkMutation$data;
  variables: IngressGroupDomainListUnlinkMutation$variables;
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
    "name": "IngressGroupDomainListUnlinkMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupDomainListUnlinkMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "fc2153446af4e59711353fd9d0d01740",
    "id": null,
    "metadata": {},
    "name": "IngressGroupDomainListUnlinkMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupDomainListUnlinkMutation(\n  $input: DomainIngressGatewayGroupPairInput!\n) {\n  unlinkDomainIngressGatewayGroup(input: $input) {\n    domainId\n    ingressGatewayGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "514cb833641a560ae46e99fca3353187";

export default node;
