/**
 * @generated SignedSource<<b069d6bffa5fe62e56b58211fcf2da43>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressPortEnforcement = "PREFERRED" | "STRICT" | "%future added value";
export type UpdateIngressFrontendInput = {
  port?: number | null | undefined;
  portEnforcement?: IngressPortEnforcement | null | undefined;
  subdomain?: string | null | undefined;
};
export type AppAddressSettingModalMutation$variables = {
  id: string;
  input: UpdateIngressFrontendInput;
};
export type AppAddressSettingModalMutation$data = {
  readonly updateIngressFrontend: {
    readonly fieldId: string;
    readonly port: number;
    readonly state: IngressFrontendState;
    readonly subdomain: string;
    readonly url: string | null | undefined;
  };
};
export type AppAddressSettingModalMutation = {
  response: AppAddressSettingModalMutation$data;
  variables: AppAddressSettingModalMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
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
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "IngressFrontend",
    "kind": "LinkedField",
    "name": "updateIngressFrontend",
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
        "name": "subdomain",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "port",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "url",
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
    "name": "AppAddressSettingModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressSettingModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "a811824be49a52b46a12cd28bb8e5c2f",
    "id": null,
    "metadata": {},
    "name": "AppAddressSettingModalMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressSettingModalMutation(\n  $id: UUID!\n  $input: UpdateIngressFrontendInput!\n) {\n  updateIngressFrontend(id: $id, input: $input) {\n    fieldId\n    subdomain\n    port\n    url\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "3a358d68cbffa53048d286e98249ad41";

export default node;
