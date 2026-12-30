/**
 * @generated SignedSource<<a4e48377d1d628c949395ff8c70b928b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainIngressGroupPairInput = {
  domainId: string;
  ingressGroupId: string;
};
export type IngressGroupLinkModalDomainMutation$variables = {
  input: DomainIngressGroupPairInput;
};
export type IngressGroupLinkModalDomainMutation$data = {
  readonly linkDomainIngressGroup: {
    readonly domainId: string;
    readonly ingressGroupId: string;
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
    "concreteType": "DomainIngressGroup",
    "kind": "LinkedField",
    "name": "linkDomainIngressGroup",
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
        "name": "ingressGroupId",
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
    "cacheID": "4a6a9856281042ff455ae47ffdbd8c30",
    "id": null,
    "metadata": {},
    "name": "IngressGroupLinkModalDomainMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupLinkModalDomainMutation(\n  $input: DomainIngressGroupPairInput!\n) {\n  linkDomainIngressGroup(input: $input) {\n    domainId\n    ingressGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "61b05e71d84b261a16e3fb3bb51e0897";

export default node;
