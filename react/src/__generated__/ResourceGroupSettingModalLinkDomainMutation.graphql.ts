/**
 * @generated SignedSource<<a961d2a52b3b43778f69151187bf5d98>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainResourceGroupPairInput = {
  domainId: string;
  resourceGroupId: string;
};
export type ResourceGroupSettingModalLinkDomainMutation$variables = {
  input: DomainResourceGroupPairInput;
};
export type ResourceGroupSettingModalLinkDomainMutation$data = {
  readonly linkDomainResourceGroup: {
    readonly domainId: string;
    readonly resourceGroupId: string;
  };
};
export type ResourceGroupSettingModalLinkDomainMutation = {
  response: ResourceGroupSettingModalLinkDomainMutation$data;
  variables: ResourceGroupSettingModalLinkDomainMutation$variables;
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
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "domainId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "resourceGroupId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupSettingModalLinkDomainMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "DomainResourceGroup",
        "kind": "LinkedField",
        "name": "linkDomainResourceGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupSettingModalLinkDomainMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "DomainResourceGroup",
        "kind": "LinkedField",
        "name": "linkDomainResourceGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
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
    ]
  },
  "params": {
    "cacheID": "34010200cdd789e1f31103a18b145c55",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupSettingModalLinkDomainMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupSettingModalLinkDomainMutation(\n  $input: DomainResourceGroupPairInput!\n) {\n  linkDomainResourceGroup(input: $input) {\n    domainId\n    resourceGroupId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "fb9e1ac17831c166ad5860e8fef8fc24";

export default node;
