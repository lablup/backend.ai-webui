/**
 * @generated SignedSource<<2583e1ba4bc5b63533fe799d3ae08af3>>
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
export type ContainerRegistryListLinkDomainMutation$variables = {
  input: DomainContainerRegistryPairInput;
};
export type ContainerRegistryListLinkDomainMutation$data = {
  readonly linkDomainContainerRegistry: {
    readonly containerRegistryId: string;
    readonly domainId: string;
    readonly id: string;
  };
};
export type ContainerRegistryListLinkDomainMutation = {
  response: ContainerRegistryListLinkDomainMutation$data;
  variables: ContainerRegistryListLinkDomainMutation$variables;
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
    "concreteType": "DomainContainerRegistry",
    "kind": "LinkedField",
    "name": "linkDomainContainerRegistry",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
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
    "name": "ContainerRegistryListLinkDomainMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryListLinkDomainMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "609dd304df76fafa1aabddda39f8d27e",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListLinkDomainMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryListLinkDomainMutation(\n  $input: DomainContainerRegistryPairInput!\n) {\n  linkDomainContainerRegistry(input: $input) {\n    id\n    domainId\n    containerRegistryId\n  }\n}\n"
  }
};
})();

(node as any).hash = "f8079c159661fdf1bd139c1afc397dde";

export default node;
