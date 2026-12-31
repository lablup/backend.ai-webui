/**
 * @generated SignedSource<<a81d700d9cbaf0bcf85fae32cc24e750>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type PresetIngressFrontendsProjectQuery$variables = {
  projectId: string;
  skip: boolean;
};
export type PresetIngressFrontendsProjectQuery$data = {
  readonly project?: {
    readonly usableIngressGatewayGroups: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly name: string;
        readonly purpose: IngressGatewayGroupPurpose;
      }>;
    };
  } | null | undefined;
};
export type PresetIngressFrontendsProjectQuery = {
  response: PresetIngressFrontendsProjectQuery$data;
  variables: PresetIngressFrontendsProjectQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "purpose",
  "storageKey": null
},
v6 = {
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
    "name": "PresetIngressFrontendsProjectQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v2/*: any*/),
                "concreteType": "IngressGatewayGroupPage",
                "kind": "LinkedField",
                "name": "usableIngressGatewayGroups",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "IngressGatewayGroup",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v3/*: any*/),
                      (v4/*: any*/),
                      (v5/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "usableIngressGatewayGroups(limit:100)"
              }
            ],
            "storageKey": null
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
    "name": "PresetIngressFrontendsProjectQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v2/*: any*/),
                "concreteType": "IngressGatewayGroupPage",
                "kind": "LinkedField",
                "name": "usableIngressGatewayGroups",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "IngressGatewayGroup",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v3/*: any*/),
                      (v4/*: any*/),
                      (v5/*: any*/),
                      (v6/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "usableIngressGatewayGroups(limit:100)"
              },
              (v6/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "5c999e1090187ca0698ad7740379bbf2",
    "id": null,
    "metadata": {},
    "name": "PresetIngressFrontendsProjectQuery",
    "operationKind": "query",
    "text": "query PresetIngressFrontendsProjectQuery(\n  $projectId: UUID!\n  $skip: Boolean!\n) {\n  project(id: $projectId) @skip(if: $skip) {\n    usableIngressGatewayGroups(limit: 100) {\n      items {\n        entityId\n        name\n        purpose\n        id\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "b03018aa9b80d1a56c0aba2751649d1b";

export default node;
