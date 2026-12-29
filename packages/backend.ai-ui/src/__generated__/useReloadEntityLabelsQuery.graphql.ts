/**
 * @generated SignedSource<<a198b28c05347607f47a6f7f2b3d9c34>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type useReloadEntityLabelsQuery$variables = {
  id: string;
};
export type useReloadEntityLabelsQuery$data = {
  readonly node: Result<{
    readonly entityLabels?: {
      readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelSettingModalFragment" | "BAIEntityLabelTokensFragment">;
    };
  } | null | undefined, unknown>;
};
export type useReloadEntityLabelsQuery = {
  response: useReloadEntityLabelsQuery$data;
  variables: useReloadEntityLabelsQuery$variables;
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
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "key": "ASC"
      }
    ]
  }
],
v3 = [
  {
    "alias": null,
    "args": (v2/*: any*/),
    "concreteType": "EntityLabelPage",
    "kind": "LinkedField",
    "name": "entityLabels",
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
    "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = [
  {
    "alias": null,
    "args": (v2/*: any*/),
    "concreteType": "EntityLabelPage",
    "kind": "LinkedField",
    "name": "entityLabels",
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
          (v4/*: any*/),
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
    "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useReloadEntityLabelsQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": null,
          "kind": "LinkedField",
          "name": "node",
          "plural": false,
          "selections": [
            {
              "kind": "InlineFragment",
              "selections": (v3/*: any*/),
              "type": "User",
              "abstractKey": null
            },
            {
              "kind": "InlineFragment",
              "selections": (v3/*: any*/),
              "type": "Role",
              "abstractKey": null
            },
            {
              "kind": "InlineFragment",
              "selections": (v3/*: any*/),
              "type": "RolePreset",
              "abstractKey": null
            },
            {
              "kind": "InlineFragment",
              "selections": (v3/*: any*/),
              "type": "DeploymentRevisionPreset",
              "abstractKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useReloadEntityLabelsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": (v5/*: any*/),
            "type": "User",
            "abstractKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": (v5/*: any*/),
            "type": "Role",
            "abstractKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": (v5/*: any*/),
            "type": "RolePreset",
            "abstractKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": (v5/*: any*/),
            "type": "DeploymentRevisionPreset",
            "abstractKey": null
          },
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "f92bbca82f2b060dfe1c671b759e3a95",
    "id": null,
    "metadata": {},
    "name": "useReloadEntityLabelsQuery",
    "operationKind": "query",
    "text": "query useReloadEntityLabelsQuery(\n  $id: ID!\n) {\n  node(id: $id) {\n    __typename\n    ... on User {\n      entityLabels(orderBy: [{key: ASC}], limit: 100) {\n        ...BAIEntityLabelTokensFragment\n        ...BAIEntityLabelSettingModalFragment\n      }\n    }\n    ... on Role {\n      entityLabels(orderBy: [{key: ASC}], limit: 100) {\n        ...BAIEntityLabelTokensFragment\n        ...BAIEntityLabelSettingModalFragment\n      }\n    }\n    ... on RolePreset {\n      entityLabels(orderBy: [{key: ASC}], limit: 100) {\n        ...BAIEntityLabelTokensFragment\n        ...BAIEntityLabelSettingModalFragment\n      }\n    }\n    ... on DeploymentRevisionPreset {\n      entityLabels(orderBy: [{key: ASC}], limit: 100) {\n        ...BAIEntityLabelTokensFragment\n        ...BAIEntityLabelSettingModalFragment\n      }\n    }\n    id\n  }\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "6509505ef18fc7a8f6405fad3e937765";

export default node;
