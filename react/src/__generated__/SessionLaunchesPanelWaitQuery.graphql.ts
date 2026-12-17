/**
 * @generated SignedSource<<813b75dffc5a36c626413380f150be75>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type TransitionHistoryActorType = "USER" | "WORKER" | "%future added value";
export type TransitionHistoryCategory = "DESIRED_STATE" | "OBSERVED_STATE" | "STATE" | "%future added value";
export type TransitionHistoryResult = "FAILURE" | "SUCCESS" | "%future added value";
export type AdminTransitionHistoryFilter = {
  AND?: ReadonlyArray<AdminTransitionHistoryFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminTransitionHistoryFilter> | null | undefined;
  OR?: ReadonlyArray<AdminTransitionHistoryFilter> | null | undefined;
  actorId?: UUIDFilter | null | undefined;
  actorType?: TransitionHistoryActorTypeEnumFilter | null | undefined;
  category?: TransitionHistoryCategoryEnumFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  fromState?: StringFilter | null | undefined;
  result?: TransitionHistoryResultEnumFilter | null | undefined;
  targetId?: UUIDFilter | null | undefined;
  targetType?: StringFilter | null | undefined;
  toState?: StringFilter | null | undefined;
};
export type StringFilter = {
  contains?: string | null | undefined;
  endsWith?: string | null | undefined;
  equals?: string | null | undefined;
  iContains?: string | null | undefined;
  iEndsWith?: string | null | undefined;
  iEquals?: string | null | undefined;
  iIn?: ReadonlyArray<string> | null | undefined;
  iNotContains?: string | null | undefined;
  iNotEndsWith?: string | null | undefined;
  iNotEquals?: string | null | undefined;
  iNotIn?: ReadonlyArray<string> | null | undefined;
  iNotStartsWith?: string | null | undefined;
  iStartsWith?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notContains?: string | null | undefined;
  notEndsWith?: string | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
  notStartsWith?: string | null | undefined;
  startsWith?: string | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type TransitionHistoryCategoryEnumFilter = {
  equals?: TransitionHistoryCategory | null | undefined;
  in?: ReadonlyArray<TransitionHistoryCategory> | null | undefined;
  notEquals?: TransitionHistoryCategory | null | undefined;
  notIn?: ReadonlyArray<TransitionHistoryCategory> | null | undefined;
};
export type TransitionHistoryActorTypeEnumFilter = {
  equals?: TransitionHistoryActorType | null | undefined;
  in?: ReadonlyArray<TransitionHistoryActorType> | null | undefined;
  notEquals?: TransitionHistoryActorType | null | undefined;
  notIn?: ReadonlyArray<TransitionHistoryActorType> | null | undefined;
};
export type TransitionHistoryResultEnumFilter = {
  equals?: TransitionHistoryResult | null | undefined;
  in?: ReadonlyArray<TransitionHistoryResult> | null | undefined;
  notEquals?: TransitionHistoryResult | null | undefined;
  notIn?: ReadonlyArray<TransitionHistoryResult> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type SessionLaunchesPanelWaitQuery$variables = {
  filter: AdminTransitionHistoryFilter;
  limit: number;
};
export type SessionLaunchesPanelWaitQuery$data = {
  readonly adminTransitionHistories: Result<{
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly targetId: string;
    }>;
  }, unknown>;
};
export type SessionLaunchesPanelWaitQuery = {
  response: SessionLaunchesPanelWaitQuery$data;
  variables: SessionLaunchesPanelWaitQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "filter"
    },
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "limit"
    }
  ],
  "concreteType": "TransitionHistoryPage",
  "kind": "LinkedField",
  "name": "adminTransitionHistories",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "TransitionHistory",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "targetId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "createdAt",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionLaunchesPanelWaitQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v1/*: any*/),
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
    "name": "SessionLaunchesPanelWaitQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "29100454c07c7ec404679429f2a7f786",
    "id": null,
    "metadata": {},
    "name": "SessionLaunchesPanelWaitQuery",
    "operationKind": "query",
    "text": "query SessionLaunchesPanelWaitQuery(\n  $filter: AdminTransitionHistoryFilter!\n  $limit: Int!\n) {\n  adminTransitionHistories(filter: $filter, limit: $limit) {\n    items {\n      targetId\n      createdAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "abdad9b21ee3ced517a4cc51de7e0206";

export default node;
