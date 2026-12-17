/**
 * @generated SignedSource<<2d9f305396beac5ed615793d88398b4a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainContainerRegistryPairInput = {
  containerRegistryId: string;
  domainId: string;
};
export type ContainerRegistryListUnlinkDomainMutation$variables = {
  input: DomainContainerRegistryPairInput;
};
export type ContainerRegistryListUnlinkDomainMutation$data = {
  readonly unlinkDomainContainerRegistry: {
    readonly containerRegistryId: string;
    readonly domainId: string;
    readonly purgedId: string;
  };
};
export type ContainerRegistryListUnlinkDomainMutation = {
  response: ContainerRegistryListUnlinkDomainMutation$data;
  variables: ContainerRegistryListUnlinkDomainMutation$variables;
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
    "concreteType": "UnlinkedDomainContainerRegistry",
    "kind": "LinkedField",
    "name": "unlinkDomainContainerRegistry",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "purgedId",
        "storageKey": null
      },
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
        "name": "containerRegistryId",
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
    "name": "ContainerRegistryListUnlinkDomainMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryListUnlinkDomainMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "5f9b58baf5328e58db7b362c7454b21b",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListUnlinkDomainMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryListUnlinkDomainMutation(\n  $input: DomainContainerRegistryPairInput!\n) {\n  unlinkDomainContainerRegistry(input: $input) {\n    purgedId\n    domainId\n    containerRegistryId\n  }\n}\n"
  }
};
})();

(node as any).hash = "23ff4ea06d7d1781477f56bd3f516345";

export default node;
