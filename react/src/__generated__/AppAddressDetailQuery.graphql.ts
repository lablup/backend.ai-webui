/**
 * @generated SignedSource<<55ed1f5b01eb9cadd91a02d84eeb03b7>>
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
export type AppAddressDetailQuery$variables = {
  entityId: string;
  groupId: string;
  isDeployment: boolean;
};
export type AppAddressDetailQuery$data = {
  readonly deployment?: {
    readonly desiredState: DeploymentDesiredState;
    readonly name: string;
    readonly state: DeploymentState;
  } | null | undefined;
  readonly ingressGatewayGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"AppAddressIngressGatewayTab_group" | "AppAddressSettingModal_group">;
  } | null | undefined;
  readonly myHeldPermissions?: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
  readonly session?: {
    readonly name: string;
  } | null | undefined;
};
export type AppAddressDetailQuery = {
  response: AppAddressDetailQuery$data;
  variables: AppAddressDetailQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "entityId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "groupId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "isDeployment"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "groupId"
  }
],
v2 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "entityId"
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
  "name": "state",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v6 = {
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
                  "value": "deployment"
                },
                {
                  "kind": "Variable",
                  "name": "scopeId",
                  "variableName": "entityId"
                },
                {
                  "kind": "Literal",
                  "name": "scopeType",
                  "value": "deployment"
                }
              ],
              "kind": "ObjectValue",
              "name": "items.0"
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
v7 = {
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
    "name": "AppAddressDetailQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "IngressGatewayGroup",
          "kind": "LinkedField",
          "name": "ingressGatewayGroup",
          "plural": false,
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "AppAddressIngressGatewayTab_group"
            },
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
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v2/*: any*/),
              "concreteType": "Deployment",
              "kind": "LinkedField",
              "name": "deployment",
              "plural": false,
              "selections": [
                (v3/*: any*/),
                (v4/*: any*/),
                (v5/*: any*/)
              ],
              "storageKey": null
            },
            "to": "NULL"
          },
          (v6/*: any*/)
        ]
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v2/*: any*/),
              "concreteType": "Session",
              "kind": "LinkedField",
              "name": "session",
              "plural": false,
              "selections": [
                (v3/*: any*/)
              ],
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressDetailQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "tcpPorts",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "allowedClientIps",
            "storageKey": null
          },
          (v7/*: any*/)
        ],
        "storageKey": null
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "Deployment",
            "kind": "LinkedField",
            "name": "deployment",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v7/*: any*/)
            ],
            "storageKey": null
          },
          (v6/*: any*/)
        ]
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "session",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v7/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "d0b1dc4fb2ee8b4eee797bc642693445",
    "id": null,
    "metadata": {},
    "name": "AppAddressDetailQuery",
    "operationKind": "query",
    "text": "query AppAddressDetailQuery(\n  $entityId: UUID!\n  $groupId: UUID!\n  $isDeployment: Boolean!\n) {\n  ingressGatewayGroup(id: $groupId) {\n    ...AppAddressIngressGatewayTab_group\n    ...AppAddressSettingModal_group\n    id\n  }\n  deployment(id: $entityId) @include(if: $isDeployment) {\n    name\n    state\n    desiredState\n    id\n  }\n  myHeldPermissions(input: {items: [{scopeType: \"deployment\", scopeId: $entityId, entityType: \"deployment\"}]}) @include(if: $isDeployment) {\n    items {\n      permissions\n    }\n  }\n  session(id: $entityId) @skip(if: $isDeployment) {\n    name\n    id\n  }\n}\n\nfragment AppAddressIngressGatewayTab_group on IngressGatewayGroup {\n  wildcardDomain\n  httpsPorts\n  tcpPorts\n  allowedClientIps\n}\n\nfragment AppAddressSettingModal_group on IngressGatewayGroup {\n  wildcardDomain\n  httpsPorts\n}\n"
  }
};
})();

(node as any).hash = "f6d7dc0d467852e6932532e9ea72e17c";

export default node;
