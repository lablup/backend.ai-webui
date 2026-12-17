/**
 * @generated SignedSource<<9d0986c13aaa2a9400dfcfe3c8f1ef08>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type TransitionHistoryActorType = "USER" | "WORKER" | "%future added value";
export type TransitionHistoryCategory = "DESIRED_STATE" | "OBSERVED_STATE" | "STATE" | "%future added value";
export type TransitionHistoryResult = "FAILURE" | "SUCCESS" | "%future added value";
export type ScopedTransitionHistoryFilter = {
  AND?: ReadonlyArray<ScopedTransitionHistoryFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedTransitionHistoryFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedTransitionHistoryFilter> | null | undefined;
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
export type DeploymentSchedulingHistoryModalQuery$variables = {
  deploymentId: string;
  filter?: ScopedTransitionHistoryFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
};
export type DeploymentSchedulingHistoryModalQuery$data = {
  readonly scopedTransitionHistories: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAISchedulingHistoryNodesFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type DeploymentSchedulingHistoryModalQuery = {
  response: DeploymentSchedulingHistoryModalQuery$data;
  variables: DeploymentSchedulingHistoryModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "deploymentId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "offset"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
  },
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "deploymentId"
      },
      {
        "kind": "Literal",
        "name": "type",
        "value": "deployment"
      }
    ],
    "kind": "ObjectValue",
    "name": "target"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentSchedulingHistoryModalQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "TransitionHistoryPage",
        "kind": "LinkedField",
        "name": "scopedTransitionHistories",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "TransitionHistory",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAISchedulingHistoryNodesFragment"
              }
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
    "name": "DeploymentSchedulingHistoryModalQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "TransitionHistoryPage",
        "kind": "LinkedField",
        "name": "scopedTransitionHistories",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
                "name": "id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "category",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "phase",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fromState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "toState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "result",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "errorCode",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "message",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "attempts",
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
                "name": "updatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": null,
                "kind": "LinkedField",
                "name": "actor",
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
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "type",
                    "storageKey": null
                  },
                  {
                    "kind": "InlineFragment",
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "userId",
                        "storageKey": null
                      }
                    ],
                    "type": "TransitionHistoryUserActor",
                    "abstractKey": null
                  }
                ],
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
    "cacheID": "ff73a3be3e134c4f2727f427925d43d4",
    "id": null,
    "metadata": {},
    "name": "DeploymentSchedulingHistoryModalQuery",
    "operationKind": "query",
    "text": "query DeploymentSchedulingHistoryModalQuery(\n  $deploymentId: UUID!\n  $filter: ScopedTransitionHistoryFilter\n  $limit: Int\n  $offset: Int\n) {\n  scopedTransitionHistories(target: {type: \"deployment\", id: $deploymentId}, filter: $filter, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      ...BAISchedulingHistoryNodesFragment\n    }\n  }\n}\n\nfragment BAISchedulingHistoryNodesFragment on TransitionHistory {\n  id\n  category\n  phase\n  fromState\n  toState\n  result\n  errorCode\n  message\n  attempts\n  createdAt\n  updatedAt\n  actor {\n    __typename\n    type\n    ... on TransitionHistoryUserActor {\n      userId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "bbf66971796adac9ea87741527d88d65";

export default node;
