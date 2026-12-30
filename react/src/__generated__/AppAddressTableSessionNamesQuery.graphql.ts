/**
 * @generated SignedSource<<48866deae9784fe0cee809147dcfc7b0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppAddressTableSessionNamesQuery$variables = {
  ids: ReadonlyArray<string>;
  limit: number;
  projectId: string;
};
export type AppAddressTableSessionNamesQuery$data = {
  readonly scopedSessions: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
};
export type AppAddressTableSessionNamesQuery = {
  response: AppAddressTableSessionNamesQuery$data;
  variables: AppAddressTableSessionNamesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "ids"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v3 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "ids"
          }
        ],
        "kind": "ObjectValue",
        "name": "entityId"
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "fields": [
      {
        "items": [
          {
            "kind": "Variable",
            "name": "projectIds.0",
            "variableName": "projectId"
          }
        ],
        "kind": "ListValue",
        "name": "projectIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressTableSessionNamesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/)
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
    "argumentDefinitions": [
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "AppAddressTableSessionNamesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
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
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "8c3c52baf9d7b300a2cdeb83c262e94f",
    "id": null,
    "metadata": {},
    "name": "AppAddressTableSessionNamesQuery",
    "operationKind": "query",
    "text": "query AppAddressTableSessionNamesQuery(\n  $projectId: UUID!\n  $ids: [UUID!]!\n  $limit: Int!\n) {\n  scopedSessions(scope: {projectIds: [$projectId]}, filter: {entityId: {in: $ids}}, limit: $limit) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "215d78c2829acde0699fe54a89510729";

export default node;
