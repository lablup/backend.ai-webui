/**
 * @generated SignedSource<<65c7457034c921995d26ed415378c5ef>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type FoldersPanelDomainQuery$variables = {
  domainId: string;
};
export type FoldersPanelDomainQuery$data = {
  readonly ready: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly trash: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type FoldersPanelDomainQuery = {
  response: FoldersPanelDomainQuery$data;
  variables: FoldersPanelDomainQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "domainId"
  }
],
v1 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v2 = {
  "fields": [
    {
      "items": [
        {
          "kind": "Variable",
          "name": "domainIds.0",
          "variableName": "domainId"
        }
      ],
      "kind": "ListValue",
      "name": "domainIds"
    }
  ],
  "kind": "ObjectValue",
  "name": "scope"
},
v3 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v4 = {
  "alias": "ready",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "READY"
        }
      }
    },
    (v1/*: any*/),
    (v2/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v3/*: any*/),
  "storageKey": null
},
v5 = {
  "alias": "trash",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "DELETED"
        }
      }
    },
    (v1/*: any*/),
    (v2/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "scopedVFolders",
  "plural": false,
  "selections": (v3/*: any*/),
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "FoldersPanelDomainQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v4/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v5/*: any*/),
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
    "name": "FoldersPanelDomainQuery",
    "selections": [
      (v4/*: any*/),
      (v5/*: any*/)
    ]
  },
  "params": {
    "cacheID": "2abae49d543f61152d78b680237ff031",
    "id": null,
    "metadata": {},
    "name": "FoldersPanelDomainQuery",
    "operationKind": "query",
    "text": "query FoldersPanelDomainQuery(\n  $domainId: UUID!\n) {\n  ready: scopedVFolders(scope: {domainIds: [$domainId]}, filter: {state: {equals: READY}}, limit: 1) {\n    totalCount\n  }\n  trash: scopedVFolders(scope: {domainIds: [$domainId]}, filter: {state: {equals: DELETED}}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "7c44a8e8630a064d451467f5e74ec0ed";

export default node;
