/**
 * @generated SignedSource<<e6f9a1eb8d16fd66ea66524796172b65>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ProjectFolderPermissionPanelQuery$variables = {
  domainId: string;
};
export type ProjectFolderPermissionPanelQuery$data = {
  readonly domain: {
    readonly " $fragmentSpreads": FragmentRefs<"DomainStoragePermissionTable_domainFrgmt">;
  } | null | undefined;
};
export type ProjectFolderPermissionPanelQuery = {
  response: ProjectFolderPermissionPanelQuery$data;
  variables: ProjectFolderPermissionPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "domainId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "domainId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v3 = {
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
    "name": "ProjectFolderPermissionPanelQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Domain",
        "kind": "LinkedField",
        "name": "domain",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DomainStoragePermissionTable_domainFrgmt"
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
    "name": "ProjectFolderPermissionPanelQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Domain",
        "kind": "LinkedField",
        "name": "domain",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "DomainStorageGroupAssignment",
            "kind": "LinkedField",
            "name": "storageGroupAssignments",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "storageGroupId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "storagePolicyId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "storageProfileId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "StoragePolicy",
                "kind": "LinkedField",
                "name": "storagePolicy",
                "plural": false,
                "selections": [
                  (v2/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "permissions",
                    "storageKey": null
                  },
                  (v3/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "StorageProfile",
                "kind": "LinkedField",
                "name": "storageProfile",
                "plural": false,
                "selections": [
                  (v2/*: any*/),
                  (v3/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "f1b788799fdf3c873e10968aaaf68f38",
    "id": null,
    "metadata": {},
    "name": "ProjectFolderPermissionPanelQuery",
    "operationKind": "query",
    "text": "query ProjectFolderPermissionPanelQuery(\n  $domainId: UUID!\n) {\n  domain(id: $domainId) {\n    ...DomainStoragePermissionTable_domainFrgmt\n    id\n  }\n}\n\nfragment DomainStoragePermissionTable_domainFrgmt on Domain {\n  entityId\n  name\n  storageGroupAssignments {\n    storageGroupId\n    storagePolicyId\n    storageProfileId\n    storagePolicy {\n      name\n      permissions\n      id\n    }\n    storageProfile {\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "35344aac4c6433795f230f07bd223a21";

export default node;
