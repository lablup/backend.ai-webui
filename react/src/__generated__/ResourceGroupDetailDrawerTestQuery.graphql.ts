/**
 * @generated SignedSource<<c4145c9b5d1c5dc76476bfd9d6968d29>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupDetailDrawerTestQuery$variables = {
  id: string;
};
export type ResourceGroupDetailDrawerTestQuery$data = {
  readonly resourceGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupDetailDrawerFragment">;
  } | null | undefined;
};
export type ResourceGroupDetailDrawerTestQuery = {
  response: ResourceGroupDetailDrawerTestQuery$data;
  variables: ResourceGroupDetailDrawerTestQuery$variables;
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupDetailDrawerTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ResourceGroupDetailDrawerFragment"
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
    "name": "ResourceGroupDetailDrawerTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "description",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "isActive",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "isPublic",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "createdAt",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "allowedSessionTypes",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingProfile",
            "kind": "LinkedField",
            "name": "schedulingProfile",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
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
                "name": "pendingTimeoutSeconds",
                "storageKey": null
              },
              (v4/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": [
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
                  (v4/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "schedulingProfileId",
            "storageKey": null
          },
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "c3cb430f164d004b57ad4c2bce67a717",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupDetailDrawerTestQuery",
    "operationKind": "query",
    "text": "query ResourceGroupDetailDrawerTestQuery(\n  $id: UUID!\n) {\n  resourceGroup(id: $id) {\n    ...ResourceGroupDetailDrawerFragment\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n\nfragment ResourceGroupDetailDrawerFragment on ResourceGroup {\n  entityId\n  name\n  description\n  isActive\n  isPublic\n  createdAt\n  allowedSessionTypes\n  schedulingProfile {\n    entityId\n    name\n    scheduler\n    pendingTimeoutSeconds\n    id\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) {\n    ...BAIEntityLabelTokensFragment\n  }\n  ...ResourceGroupSettingModalFragment\n}\n\nfragment ResourceGroupSettingModalFragment on ResourceGroup {\n  entityId\n  name\n  description\n  isActive\n  isPublic\n  allowedSessionTypes\n  schedulingProfileId\n}\n"
  }
};
})();

(node as any).hash = "b95067736d3da16b53a702ea4ffd33a1";

export default node;
