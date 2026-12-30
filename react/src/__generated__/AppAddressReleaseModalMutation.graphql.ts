/**
 * @generated SignedSource<<c9dead342f68c1546951a984ed06cc6d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type AppAddressReleaseModalMutation$variables = {
  id: string;
};
export type AppAddressReleaseModalMutation$data = {
  readonly purgeIngressFrontend: {
    readonly fieldId: string;
    readonly state: IngressFrontendState;
  };
};
export type AppAddressReleaseModalMutation = {
  response: AppAddressReleaseModalMutation$data;
  variables: AppAddressReleaseModalMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "IngressFrontend",
    "kind": "LinkedField",
    "name": "purgeIngressFrontend",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "fieldId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "state",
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
    "name": "AppAddressReleaseModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressReleaseModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "eae676e842fdffaefe3684ad56eb000c",
    "id": null,
    "metadata": {},
    "name": "AppAddressReleaseModalMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressReleaseModalMutation(\n  $id: UUID!\n) {\n  purgeIngressFrontend(id: $id) {\n    fieldId\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "8d2701c21b603777fe7ea81ec7e02d0d";

export default node;
