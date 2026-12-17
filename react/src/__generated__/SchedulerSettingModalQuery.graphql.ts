/**
 * @generated SignedSource<<1c1344e190a15d170f61ef0302c1313b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SchedulerSettingModalQuery$variables = {
  limit: number;
};
export type SchedulerSettingModalQuery$data = {
  readonly adminSchedulingProfiles: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly scheduler: string;
      readonly schedulerSettings: unknown;
    }>;
  };
};
export type SchedulerSettingModalQuery = {
  response: SchedulerSettingModalQuery$data;
  variables: SchedulerSettingModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "limit",
        "variableName": "limit"
      },
      {
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "name": "ASC"
          }
        ]
      }
    ],
    "concreteType": "SchedulingProfilePage",
    "kind": "LinkedField",
    "name": "adminSchedulingProfiles",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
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
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "scheduler",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "schedulerSettings",
            "storageKey": null
          }
        ],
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
    "name": "SchedulerSettingModalQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulerSettingModalQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c2a03dba8857fd185cc1baff28e51797",
    "id": null,
    "metadata": {},
    "name": "SchedulerSettingModalQuery",
    "operationKind": "query",
    "text": "query SchedulerSettingModalQuery(\n  $limit: Int!\n) {\n  adminSchedulingProfiles(orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      id\n      entityId\n      name\n      scheduler\n      schedulerSettings\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3d87ef0a19faaee73693861be071b45f";

export default node;
