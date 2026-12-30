/**
 * @generated SignedSource<<28072ee85748ed487a5809cdd889a92f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type CreateIngressGroupInput = {
  allowedClientIps?: ReadonlyArray<string> | null | undefined;
  httpsPorts?: ReadonlyArray<number> | null | undefined;
  isDefault?: boolean;
  name: string;
  network: IngressGroupNetwork;
  purpose: IngressGroupPurpose;
  tcpPorts?: ReadonlyArray<number> | null | undefined;
  wildcardDomain?: string | null | undefined;
};
export type IngressGroupSettingModalCreateMutation$variables = {
  input: CreateIngressGroupInput;
};
export type IngressGroupSettingModalCreateMutation$data = {
  readonly adminCreateIngressGroup: {
    readonly id: string;
  };
};
export type IngressGroupSettingModalCreateMutation = {
  response: IngressGroupSettingModalCreateMutation$data;
  variables: IngressGroupSettingModalCreateMutation$variables;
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
    "concreteType": "IngressGroup",
    "kind": "LinkedField",
    "name": "adminCreateIngressGroup",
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
    "name": "IngressGroupSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "12f835a4f38f3923bc4490a30f5763d6",
    "id": null,
    "metadata": {},
    "name": "IngressGroupSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupSettingModalCreateMutation(\n  $input: CreateIngressGroupInput!\n) {\n  adminCreateIngressGroup(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "8e8b88f2b13ba5507f0eb41934514af6";

export default node;
