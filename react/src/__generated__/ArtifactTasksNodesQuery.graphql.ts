/**
 * @generated SignedSource<<2303b5be490df0567f3c51db5dc97ba7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ArtifactRegistryScanState = "FAILED" | "PENDING" | "RUNNING" | "SUCCEEDED" | "%future added value";
export type ArtifactRevisionDesiredState = "AVAILABLE" | "SCANNED" | "%future added value";
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
export type ArtifactTasksNodesQuery$variables = {
  ids: ReadonlyArray<string>;
};
export type ArtifactTasksNodesQuery$data = {
  readonly nodes: ReadonlyArray<{
    readonly desiredState?: ArtifactRevisionDesiredState | null | undefined;
    readonly id?: string;
    readonly revisionState?: ArtifactRevisionState;
    readonly scanState?: ArtifactRegistryScanState;
  } | null | undefined>;
};
export type ArtifactTasksNodesQuery = {
  response: ArtifactTasksNodesQuery$data;
  variables: ArtifactTasksNodesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "ids",
    "variableName": "ids"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": "revisionState",
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v5 = {
  "alias": "scanState",
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ArtifactTasksNodesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "kind": "InlineFragment",
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "type": "ArtifactRevision",
            "abstractKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": [
              (v2/*: any*/),
              (v5/*: any*/)
            ],
            "type": "ArtifactRegistryScan",
            "abstractKey": null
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
    "name": "ArtifactTasksNodesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          (v2/*: any*/),
          {
            "kind": "InlineFragment",
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "type": "ArtifactRevision",
            "abstractKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": [
              (v5/*: any*/)
            ],
            "type": "ArtifactRegistryScan",
            "abstractKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "d2806ba32fd2a34b1778df2ae1775a19",
    "id": null,
    "metadata": {},
    "name": "ArtifactTasksNodesQuery",
    "operationKind": "query",
    "text": "query ArtifactTasksNodesQuery(\n  $ids: [ID!]!\n) {\n  nodes(ids: $ids) {\n    __typename\n    ... on ArtifactRevision {\n      id\n      revisionState: state\n      desiredState\n    }\n    ... on ArtifactRegistryScan {\n      id\n      scanState: state\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "b28ce28267c959e0119cfcd92e1d00ce";

export default node;
