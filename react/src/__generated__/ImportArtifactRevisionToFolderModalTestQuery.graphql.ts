/**
 * @generated SignedSource<<62d2fba036cd3dcadd32ff7c2f448d33>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ImportArtifactRevisionToFolderModalTestQuery$variables = Record<PropertyKey, never>;
export type ImportArtifactRevisionToFolderModalTestQuery$data = {
  readonly adminProjects: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ImportArtifactRevisionToFolderModalModelStoreProjectsFragment">;
    }>;
  };
  readonly artifact: {
    readonly revisions: {
      readonly items: ReadonlyArray<{
        readonly " $fragmentSpreads": FragmentRefs<"ImportArtifactRevisionToFolderModalArtifactRevisionFragment">;
      }>;
    };
  } | null | undefined;
};
export type ImportArtifactRevisionToFolderModalTestQuery = {
  response: ImportArtifactRevisionToFolderModalTestQuery$data;
  variables: ImportArtifactRevisionToFolderModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "type": {
        "equals": "MODEL_STORE"
      }
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v1 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000001"
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ImportArtifactRevisionToFolderModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "adminProjects",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ImportArtifactRevisionToFolderModalModelStoreProjectsFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminProjects(filter:{\"type\":{\"equals\":\"MODEL_STORE\"}},limit:100)"
      },
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "artifact",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactRevision",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "ImportArtifactRevisionToFolderModalArtifactRevisionFragment"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(limit:1)"
          }
        ],
        "storageKey": "artifact(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ImportArtifactRevisionToFolderModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "adminProjects",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "name",
                "storageKey": null
              },
              (v3/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminProjects(filter:{\"type\":{\"equals\":\"MODEL_STORE\"}},limit:100)"
      },
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "artifact",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactRevision",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v3/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "fieldId",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "version",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(limit:1)"
          },
          (v3/*: any*/)
        ],
        "storageKey": "artifact(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "fbdf1847d4e5e918e2030686ed9126dc",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminProjects": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ProjectPage"
        },
        "adminProjects.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Project"
        },
        "adminProjects.items.entityId": (v4/*: any*/),
        "adminProjects.items.id": (v5/*: any*/),
        "adminProjects.items.name": (v6/*: any*/),
        "artifact": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Artifact"
        },
        "artifact.id": (v5/*: any*/),
        "artifact.revisions": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ArtifactRevisionPage"
        },
        "artifact.revisions.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ArtifactRevision"
        },
        "artifact.revisions.items.fieldId": (v4/*: any*/),
        "artifact.revisions.items.id": (v5/*: any*/),
        "artifact.revisions.items.version": (v6/*: any*/)
      }
    },
    "name": "ImportArtifactRevisionToFolderModalTestQuery",
    "operationKind": "query",
    "text": "query ImportArtifactRevisionToFolderModalTestQuery {\n  adminProjects(filter: {type: {equals: MODEL_STORE}}, limit: 100) {\n    items {\n      ...ImportArtifactRevisionToFolderModalModelStoreProjectsFragment\n      id\n    }\n  }\n  artifact(id: \"00000000-0000-4000-8000-000000000001\") {\n    revisions(limit: 1) {\n      items {\n        ...ImportArtifactRevisionToFolderModalArtifactRevisionFragment\n        id\n      }\n    }\n    id\n  }\n}\n\nfragment ImportArtifactRevisionToFolderModalArtifactRevisionFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n}\n\nfragment ImportArtifactRevisionToFolderModalModelStoreProjectsFragment on Project {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "fcda7801d255969d37c9f9d6a916c153";

export default node;
