/**
 * @generated SignedSource<<e9b385ff5ea0a405179ba8cab79fcaa5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type AppAddressActionsQuery$variables = {
  entityId: string;
  groupId: string;
  ingressId: string;
};
export type AppAddressActionsQuery$data = {
  readonly deployment: {
    readonly desiredState: DeploymentDesiredState;
    readonly name: string;
    readonly projectId: string;
    readonly state: DeploymentState;
  } | null | undefined;
  readonly ingressGatewayGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"AppAddressSettingModal_group">;
  } | null | undefined;
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type AppAddressActionsQuery = {
  response: AppAddressActionsQuery$data;
  variables: AppAddressActionsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "entityId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "groupId"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "ingressId"
},
v3 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "groupId"
  }
],
v4 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "entityId"
  }
],
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v9 = {
  "kind": "Variable",
  "name": "scopeId",
  "variableName": "ingressId"
},
v10 = {
  "kind": "Literal",
  "name": "scopeType",
  "value": "ingress"
},
v11 = {
  "alias": null,
  "args": [
    {
      "fields": [
        {
          "items": [
            {
              "fields": [
                {
                  "kind": "Literal",
                  "name": "entityType",
                  "value": "ingress"
                },
                (v9/*: any*/),
                (v10/*: any*/)
              ],
              "kind": "ObjectValue",
              "name": "items.0"
            },
            {
              "fields": [
                {
                  "kind": "Literal",
                  "name": "entityType",
                  "value": "entity_share"
                },
                (v9/*: any*/),
                (v10/*: any*/)
              ],
              "kind": "ObjectValue",
              "name": "items.1"
            }
          ],
          "kind": "ListValue",
          "name": "items"
        }
      ],
      "kind": "ObjectValue",
      "name": "input"
    }
  ],
  "concreteType": "MyHeldPermissionsPayload",
  "kind": "LinkedField",
  "name": "myHeldPermissions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "HeldPermission",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "permissions",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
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
    "name": "AppAddressActionsQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v3/*: any*/),
          "concreteType": "IngressGatewayGroup",
          "kind": "LinkedField",
          "name": "ingressGatewayGroup",
          "plural": false,
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "AppAddressSettingModal_group"
            }
          ],
          "storageKey": null
        },
        "to": "NULL"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v4/*: any*/),
          "concreteType": "Deployment",
          "kind": "LinkedField",
          "name": "deployment",
          "plural": false,
          "selections": [
            (v5/*: any*/),
            (v6/*: any*/),
            (v7/*: any*/),
            (v8/*: any*/)
          ],
          "storageKey": null
        },
        "to": "NULL"
      },
      (v11/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "AppAddressActionsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "wildcardDomain",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "httpsPorts",
            "storageKey": null
          },
          (v12/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v12/*: any*/)
        ],
        "storageKey": null
      },
      (v11/*: any*/)
    ]
  },
  "params": {
    "cacheID": "b12adec9a81451e83f33fd5db9062740",
    "id": null,
    "metadata": {},
    "name": "AppAddressActionsQuery",
    "operationKind": "query",
    "text": "query AppAddressActionsQuery(\n  $entityId: UUID!\n  $ingressId: UUID!\n  $groupId: UUID!\n) {\n  ingressGatewayGroup(id: $groupId) {\n    ...AppAddressSettingModal_group\n    id\n  }\n  deployment(id: $entityId) {\n    name\n    projectId\n    state\n    desiredState\n    id\n  }\n  myHeldPermissions(input: {items: [{scopeType: \"ingress\", scopeId: $ingressId, entityType: \"ingress\"}, {scopeType: \"ingress\", scopeId: $ingressId, entityType: \"entity_share\"}]}) {\n    items {\n      permissions\n    }\n  }\n}\n\nfragment AppAddressSettingModal_group on IngressGatewayGroup {\n  wildcardDomain\n  httpsPorts\n}\n"
  }
};
})();

(node as any).hash = "18fad1e8fbabce6824698ab2e787306c";

export default node;
