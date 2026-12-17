/**
 * @generated SignedSource<<cc025bb5ddc0c2a59d35abf434d6b86c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type FairShareListNamesQuery$variables = {
  domainId: string;
  projectId: string;
  resourceGroupId: string;
  skipDomain: boolean;
  skipProject: boolean;
  skipResourceGroup: boolean;
};
export type FairShareListNamesQuery$data = {
  readonly domain?: Result<{
    readonly name: string;
  } | null | undefined, unknown>;
  readonly project?: Result<{
    readonly name: string;
  } | null | undefined, unknown>;
  readonly resourceGroup?: Result<{
    readonly name: string;
  } | null | undefined, unknown>;
};
export type FairShareListNamesQuery = {
  response: FairShareListNamesQuery$data;
  variables: FairShareListNamesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "resourceGroupId"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipDomain"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipProject"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipResourceGroup"
},
v6 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "resourceGroupId"
  }
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v8 = [
  (v7/*: any*/)
],
v9 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "domainId"
  }
],
v10 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v11 = [
  (v7/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "id",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "FairShareListNamesQuery",
    "selections": [
      {
        "condition": "skipResourceGroup",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v6/*: any*/),
              "concreteType": "ResourceGroup",
              "kind": "LinkedField",
              "name": "resourceGroup",
              "plural": false,
              "selections": (v8/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "skipDomain",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v9/*: any*/),
              "concreteType": "Domain",
              "kind": "LinkedField",
              "name": "domain",
              "plural": false,
              "selections": (v8/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "skipProject",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v10/*: any*/),
              "concreteType": "Project",
              "kind": "LinkedField",
              "name": "project",
              "plural": false,
              "selections": (v8/*: any*/),
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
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
      (v1/*: any*/),
      (v5/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Operation",
    "name": "FairShareListNamesQuery",
    "selections": [
      {
        "condition": "skipResourceGroup",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v6/*: any*/),
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": (v11/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipDomain",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v9/*: any*/),
            "concreteType": "Domain",
            "kind": "LinkedField",
            "name": "domain",
            "plural": false,
            "selections": (v11/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipProject",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v10/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": (v11/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "0b3880a0766b83267dfa2f6c34701154",
    "id": null,
    "metadata": {},
    "name": "FairShareListNamesQuery",
    "operationKind": "query",
    "text": "query FairShareListNamesQuery(\n  $resourceGroupId: UUID!\n  $domainId: UUID!\n  $projectId: UUID!\n  $skipResourceGroup: Boolean!\n  $skipDomain: Boolean!\n  $skipProject: Boolean!\n) {\n  resourceGroup(id: $resourceGroupId) @skip(if: $skipResourceGroup) {\n    name\n    id\n  }\n  domain(id: $domainId) @skip(if: $skipDomain) {\n    name\n    id\n  }\n  project(id: $projectId) @skip(if: $skipProject) {\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "8b3f79fa24f83df144b28fc40af5c5e3";

export default node;
