/**
 * @generated SignedSource<<24bf34d14b254e92080971137aa9822d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type QuotaSettingModalProjectMutation$variables = {
  id: string;
  policyId: string;
};
export type QuotaSettingModalProjectMutation$data = {
  readonly updateProject: {
    readonly id: string;
    readonly storagePolicy: {
      readonly entityId: string;
      readonly maxQuotaScopeSize: number | null | undefined;
      readonly maxVfolderCount: number | null | undefined;
      readonly name: string;
    } | null | undefined;
  };
};
export type QuotaSettingModalProjectMutation = {
  response: QuotaSettingModalProjectMutation$data;
  variables: QuotaSettingModalProjectMutation$variables;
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
    "name": "policyId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  },
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "storagePolicyId",
        "variableName": "policyId"
      }
    ],
    "kind": "ObjectValue",
    "name": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxQuotaScopeSize",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxVfolderCount",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "QuotaSettingModalProjectMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "updateProject",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "storagePolicy",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/)
            ],
            "storageKey": null
          }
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
    "name": "QuotaSettingModalProjectMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "updateProject",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "storagePolicy",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "131ce3ee0b2a780f41586ba85485ec9b",
    "id": null,
    "metadata": {},
    "name": "QuotaSettingModalProjectMutation",
    "operationKind": "mutation",
    "text": "mutation QuotaSettingModalProjectMutation(\n  $id: UUID!\n  $policyId: UUID!\n) {\n  updateProject(id: $id, input: {storagePolicyId: $policyId}) {\n    id\n    storagePolicy {\n      entityId\n      name\n      maxQuotaScopeSize\n      maxVfolderCount\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "417a123e23dd461eb802bb1dda932d4b";

export default node;
