/**
 * @generated SignedSource<<8eb18ea10b10e81500995b930470f828>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type EntityLabelScope = {
  targets: ReadonlyArray<EntityLabelTargetInput>;
};
export type EntityLabelTargetInput = {
  id: string;
  type: string;
};
export type BAIEntityLabelTargetCellQuery$variables = {
  scope: EntityLabelScope;
};
export type BAIEntityLabelTargetCellQuery$data = {
  readonly scopedEntityLabels: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelSettingModalFragment" | "BAIEntityLabelTokensFragment">;
  };
};
export type BAIEntityLabelTargetCellQuery = {
  response: BAIEntityLabelTargetCellQuery$data;
  variables: BAIEntityLabelTargetCellQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "scope"
  }
],
v1 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  },
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIEntityLabelTargetCellQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "EntityLabelPage",
        "kind": "LinkedField",
        "name": "scopedEntityLabels",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIEntityLabelTokensFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIEntityLabelSettingModalFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIEntityLabelTargetCellQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "EntityLabelPage",
        "kind": "LinkedField",
        "name": "scopedEntityLabels",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "EntityLabel",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "key",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "value",
                "storageKey": null
              },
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
                "name": "fieldId",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "26581614fa36c9fc140bae1ea6651436",
    "id": null,
    "metadata": {},
    "name": "BAIEntityLabelTargetCellQuery",
    "operationKind": "query",
    "text": "query BAIEntityLabelTargetCellQuery(\n  $scope: EntityLabelScope!\n) {\n  scopedEntityLabels(scope: $scope, limit: 100) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "b3c1793049d36dc28fa6767d78a9d096";

export default node;
