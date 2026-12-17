/**
 * @generated SignedSource<<5d4aa126f3d687b06a125a4cba8870c0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateAppConfigDefinitionInput = {
  name: string;
};
export type AppConfigFixtureDiagnosticsSectionDefinitionMutation$variables = {
  input: CreateAppConfigDefinitionInput;
};
export type AppConfigFixtureDiagnosticsSectionDefinitionMutation$data = {
  readonly adminCreateAppConfigDefinition: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type AppConfigFixtureDiagnosticsSectionDefinitionMutation = {
  response: AppConfigFixtureDiagnosticsSectionDefinitionMutation$data;
  variables: AppConfigFixtureDiagnosticsSectionDefinitionMutation$variables;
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
    "concreteType": "AppConfigDefinition",
    "kind": "LinkedField",
    "name": "adminCreateAppConfigDefinition",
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
        "name": "entityId",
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
    "name": "AppConfigFixtureDiagnosticsSectionDefinitionMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppConfigFixtureDiagnosticsSectionDefinitionMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ffc74f44ddd29a82ed6241b73b7f9a84",
    "id": null,
    "metadata": {},
    "name": "AppConfigFixtureDiagnosticsSectionDefinitionMutation",
    "operationKind": "mutation",
    "text": "mutation AppConfigFixtureDiagnosticsSectionDefinitionMutation(\n  $input: CreateAppConfigDefinitionInput!\n) {\n  adminCreateAppConfigDefinition(input: $input) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "b55378e1cff1467cad8a9277518b00fb";

export default node;
