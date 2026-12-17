/**
 * @generated SignedSource<<d6ade56751ac06e6a30a427b0334830c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppConfigScopeType = "DOMAIN" | "PUBLIC" | "USER" | "%future added value";
export type CreateAppConfigAllowListItemInput = {
  definitionId: string;
  rank?: number | null | undefined;
  scopeType: AppConfigScopeType;
};
export type AppConfigFixtureDiagnosticsSectionAllowListMutation$variables = {
  input: CreateAppConfigAllowListItemInput;
};
export type AppConfigFixtureDiagnosticsSectionAllowListMutation$data = {
  readonly adminCreateAppConfigAllowListItem: {
    readonly id: string;
  };
};
export type AppConfigFixtureDiagnosticsSectionAllowListMutation = {
  response: AppConfigFixtureDiagnosticsSectionAllowListMutation$data;
  variables: AppConfigFixtureDiagnosticsSectionAllowListMutation$variables;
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
    "concreteType": "AppConfigAllowListItem",
    "kind": "LinkedField",
    "name": "adminCreateAppConfigAllowListItem",
    "plural": false,
    "selections": [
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AppConfigFixtureDiagnosticsSectionAllowListMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppConfigFixtureDiagnosticsSectionAllowListMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "a7396a8e0d69385993a3d6aebb4e109f",
    "id": null,
    "metadata": {},
    "name": "AppConfigFixtureDiagnosticsSectionAllowListMutation",
    "operationKind": "mutation",
    "text": "mutation AppConfigFixtureDiagnosticsSectionAllowListMutation(\n  $input: CreateAppConfigAllowListItemInput!\n) {\n  adminCreateAppConfigAllowListItem(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "2efa8051bb2dd39386436b04f7f7bef7";

export default node;
