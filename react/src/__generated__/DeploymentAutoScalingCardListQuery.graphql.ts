/**
 * @generated SignedSource<<82915f091a098cc7f1592d113d89edf8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentAutoScalingCardListQuery$variables = {
  deploymentId: string;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
};
export type DeploymentAutoScalingCardListQuery$data = {
  readonly deployment: {
    readonly autoScalingRules: {
      readonly items: ReadonlyArray<{
        readonly fieldId: string;
        readonly id: string;
        readonly metricPresetId: string;
        readonly " $fragmentSpreads": FragmentRefs<"AutoScalingRuleEditorModalFragment" | "AutoScalingRuleListNodesFragment">;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type DeploymentAutoScalingCardListQuery = {
  response: DeploymentAutoScalingCardListQuery$data;
  variables: DeploymentAutoScalingCardListQuery$variables;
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
    "name": "id",
    "variableName": "deploymentId"
  }
],
v2 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "metricPresetId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAutoScalingCardListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "DeploymentAutoScalingRulePage",
            "kind": "LinkedField",
            "name": "autoScalingRules",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "DeploymentAutoScalingRule",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  (v6/*: any*/),
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "AutoScalingRuleListNodesFragment"
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "AutoScalingRuleEditorModalFragment"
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
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAutoScalingCardListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "DeploymentAutoScalingRulePage",
            "kind": "LinkedField",
            "name": "autoScalingRules",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "DeploymentAutoScalingRule",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "minThreshold",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "maxThreshold",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "stepSize",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "cooldownSeconds",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "minReplicas",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "maxReplicas",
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
                    "name": "lastTriggeredAt",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "9b2f5109b891cdc236a858ca6ebe768c",
    "id": null,
    "metadata": {},
    "name": "DeploymentAutoScalingCardListQuery",
    "operationKind": "query",
    "text": "query DeploymentAutoScalingCardListQuery(\n  $deploymentId: UUID!\n  $limit: Int\n  $offset: Int\n) {\n  deployment(id: $deploymentId) {\n    autoScalingRules(limit: $limit, offset: $offset) {\n      totalCount\n      items {\n        id\n        fieldId\n        metricPresetId\n        ...AutoScalingRuleListNodesFragment\n        ...AutoScalingRuleEditorModalFragment\n      }\n    }\n    id\n  }\n}\n\nfragment AutoScalingRuleEditorModalFragment on DeploymentAutoScalingRule {\n  id\n  fieldId\n  metricPresetId\n  minThreshold\n  maxThreshold\n  stepSize\n  cooldownSeconds\n  minReplicas\n  maxReplicas\n}\n\nfragment AutoScalingRuleListNodesFragment on DeploymentAutoScalingRule {\n  id\n  metricPresetId\n  minThreshold\n  maxThreshold\n  stepSize\n  cooldownSeconds\n  minReplicas\n  maxReplicas\n  createdAt\n  lastTriggeredAt\n  ...AutoScalingRuleEditorModalFragment\n}\n"
  }
};
})();

(node as any).hash = "fe170ab007c4e2694de672aab5a83a49";

export default node;
