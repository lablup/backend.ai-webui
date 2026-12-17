/**
 * @generated SignedSource<<37e656d10054b078bb34212722bec261>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateProjectContainerRegistryInput = {
  isDefault: boolean;
  namespaceId: string;
  projectId: string;
};
export type BAIProjectSettingModalDefaultRegistryMutation$variables = {
  input: UpdateProjectContainerRegistryInput;
};
export type BAIProjectSettingModalDefaultRegistryMutation$data = {
  readonly updateProjectContainerRegistry: {
    readonly id: string;
    readonly isDefault: boolean;
  };
};
export type BAIProjectSettingModalDefaultRegistryMutation = {
  response: BAIProjectSettingModalDefaultRegistryMutation$data;
  variables: BAIProjectSettingModalDefaultRegistryMutation$variables;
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
    "concreteType": "ProjectContainerRegistry",
    "kind": "LinkedField",
    "name": "updateProjectContainerRegistry",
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
        "name": "isDefault",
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
    "name": "BAIProjectSettingModalDefaultRegistryMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIProjectSettingModalDefaultRegistryMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "658ccb4876cb2f69974ad07c767cac3b",
    "id": null,
    "metadata": {},
    "name": "BAIProjectSettingModalDefaultRegistryMutation",
    "operationKind": "mutation",
    "text": "mutation BAIProjectSettingModalDefaultRegistryMutation(\n  $input: UpdateProjectContainerRegistryInput!\n) {\n  updateProjectContainerRegistry(input: $input) {\n    id\n    isDefault\n  }\n}\n"
  }
};
})();

(node as any).hash = "449781e0a6f39fa5919aaf837cdf3649";

export default node;
