/**
 * @generated SignedSource<<5b34c3ace475d3bf6b3fab86e5bf5fdb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourceGroupDefaultSessionOptionsModalSharingQuery$variables = {
  sessionProfileId: string;
};
export type ResourceGroupDefaultSessionOptionsModalSharingQuery$data = {
  readonly adminResourceGroups: {
    readonly totalCount: number;
  };
};
export type ResourceGroupDefaultSessionOptionsModalSharingQuery = {
  response: ResourceGroupDefaultSessionOptionsModalSharingQuery$data;
  variables: ResourceGroupDefaultSessionOptionsModalSharingQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "sessionProfileId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "equals",
                "variableName": "sessionProfileId"
              }
            ],
            "kind": "ObjectValue",
            "name": "sessionProfileId"
          }
        ],
        "kind": "ObjectValue",
        "name": "filter"
      }
    ],
    "concreteType": "ResourceGroupPage",
    "kind": "LinkedField",
    "name": "adminResourceGroups",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupDefaultSessionOptionsModalSharingQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupDefaultSessionOptionsModalSharingQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "b72ccebe31f8e89ecf3cbfa0b5ea3f9a",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupDefaultSessionOptionsModalSharingQuery",
    "operationKind": "query",
    "text": "query ResourceGroupDefaultSessionOptionsModalSharingQuery(\n  $sessionProfileId: UUID!\n) {\n  adminResourceGroups(filter: {sessionProfileId: {equals: $sessionProfileId}}) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "7264630690ff4befe790a677844d19dc";

export default node;
