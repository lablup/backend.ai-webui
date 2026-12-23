/**
 * @generated SignedSource<<ae5bda5660663762ad7f6b6f2f07400f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SchedulingProfileSharedNoticeQuery$variables = {
  id: string;
  limit: number;
};
export type SchedulingProfileSharedNoticeQuery$data = {
  readonly schedulingProfile: {
    readonly resourceGroups: {
      readonly items: ReadonlyArray<{
        readonly name: string;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type SchedulingProfileSharedNoticeQuery = {
  response: SchedulingProfileSharedNoticeQuery$data;
  variables: SchedulingProfileSharedNoticeQuery$variables;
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
    "name": "limit"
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
  "name": "totalCount",
  "storageKey": null
},
v5 = {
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
    "name": "SchedulingProfileSharedNoticeQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "schedulingProfile",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "resourceGroups",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v3/*: any*/)
                ],
                "storageKey": null
              },
              (v4/*: any*/)
            ],
            "storageKey": null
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
    "name": "SchedulingProfileSharedNoticeQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "schedulingProfile",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "resourceGroups",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v3/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
              (v4/*: any*/)
            ],
            "storageKey": null
          },
          (v5/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "646eab8e6c74c4dcce81663ba849207f",
    "id": null,
    "metadata": {},
    "name": "SchedulingProfileSharedNoticeQuery",
    "operationKind": "query",
    "text": "query SchedulingProfileSharedNoticeQuery(\n  $id: UUID!\n  $limit: Int!\n) {\n  schedulingProfile(id: $id) {\n    resourceGroups(limit: $limit, orderBy: [{name: ASC}]) {\n      items {\n        name\n        id\n      }\n      totalCount\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "cd942965ac2109124c8913599488f954";

export default node;
