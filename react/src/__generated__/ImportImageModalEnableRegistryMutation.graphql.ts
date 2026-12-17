/**
 * @generated SignedSource<<6ca8e8ae296ff6a64937172ebe9640ab>>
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
export type ImportImageModalEnableRegistryMutation$variables = {
  input: DomainContainerRegistryPairInput;
};
export type ImportImageModalEnableRegistryMutation$data = {
  readonly linkDomainContainerRegistry: {
    readonly containerRegistryId: string;
    readonly domainId: string;
    readonly id: string;
  };
};
export type ImportImageModalEnableRegistryMutation = {
  response: ImportImageModalEnableRegistryMutation$data;
  variables: ImportImageModalEnableRegistryMutation$variables;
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
    "name": "ImportImageModalEnableRegistryMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ImportImageModalEnableRegistryMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "59c45a006c9a9a776e38441c50ab784d",
    "id": null,
    "metadata": {},
    "name": "ImportImageModalEnableRegistryMutation",
    "operationKind": "mutation",
    "text": "mutation ImportImageModalEnableRegistryMutation(\n  $input: DomainContainerRegistryPairInput!\n) {\n  linkDomainContainerRegistry(input: $input) {\n    id\n    domainId\n    containerRegistryId\n  }\n}\n"
  }
};
})();

(node as any).hash = "5723e0cb6f81c619cb5c5967ee0c8e0b";

export default node;
