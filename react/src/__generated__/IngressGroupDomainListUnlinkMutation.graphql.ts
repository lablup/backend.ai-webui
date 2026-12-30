/**
 * @generated SignedSource<<bbd5972d460d8207cf1659f0ae52c8a6>>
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
export type IngressGroupDomainListUnlinkMutation$variables = {
  input: DomainIngressGroupPairInput;
};
export type IngressGroupDomainListUnlinkMutation$data = {
  readonly unlinkDomainIngressGroup: {
    readonly domainId: string;
    readonly ingressGroupId: string;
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
    "concreteType": "DomainIngressGroup",
    "kind": "LinkedField",
    "name": "unlinkDomainIngressGroup",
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
    "cacheID": "0c46ef33e76b53dffb8454a2ca118b74",
    "id": null,
    "metadata": {},
    "name": "IngressGroupDomainListUnlinkMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupDomainListUnlinkMutation(\n  $input: DomainIngressGroupPairInput!\n) {\n  unlinkDomainIngressGroup(input: $input) {\n    domainId\n    ingressGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "ea74e6f013a2e9bd8bc82fa004557b73";

export default node;
