/**
 * @generated SignedSource<<c17ece2a92e2abb13b04629b03afdc7c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ArtifactRemoteState = "AVAILABLE" | "FAILED" | "SCANNED" | "%future added value";
export type ArtifactRevisionDesiredState = "AVAILABLE" | "SCANNED" | "%future added value";
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type ArtifactRevisionFilter = {
  artifactId?: UUIDFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  desiredState?: ArtifactRevisionDesiredStateEnumFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  remoteState?: ArtifactRemoteStateEnumFilter | null | undefined;
  sizeBytes?: BigIntFilter | null | undefined;
  sourceUpdatedAt?: DateTimeFilter | null | undefined;
  state?: ArtifactRevisionStateEnumFilter | null | undefined;
  storageNamespaceId?: UUIDFilter | null | undefined;
  targetVfolderId?: UUIDFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  version?: StringFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type StringFilter = {
  contains?: string | null | undefined;
  endsWith?: string | null | undefined;
  equals?: string | null | undefined;
  iContains?: string | null | undefined;
  iEndsWith?: string | null | undefined;
  iEquals?: string | null | undefined;
  iIn?: ReadonlyArray<string> | null | undefined;
  iNotContains?: string | null | undefined;
  iNotEndsWith?: string | null | undefined;
  iNotEquals?: string | null | undefined;
  iNotIn?: ReadonlyArray<string> | null | undefined;
  iNotStartsWith?: string | null | undefined;
  iStartsWith?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notContains?: string | null | undefined;
  notEndsWith?: string | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
  notStartsWith?: string | null | undefined;
  startsWith?: string | null | undefined;
};
export type BigIntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type ArtifactRevisionDesiredStateEnumFilter = {
  equals?: ArtifactRevisionDesiredState | null | undefined;
  in?: ReadonlyArray<ArtifactRevisionDesiredState> | null | undefined;
  notEquals?: ArtifactRevisionDesiredState | null | undefined;
  notIn?: ReadonlyArray<ArtifactRevisionDesiredState> | null | undefined;
};
export type ArtifactRevisionStateEnumFilter = {
  equals?: ArtifactRevisionState | null | undefined;
  in?: ReadonlyArray<ArtifactRevisionState> | null | undefined;
  notEquals?: ArtifactRevisionState | null | undefined;
  notIn?: ReadonlyArray<ArtifactRevisionState> | null | undefined;
};
export type ArtifactRemoteStateEnumFilter = {
  equals?: ArtifactRemoteState | null | undefined;
  in?: ReadonlyArray<ArtifactRemoteState> | null | undefined;
  notEquals?: ArtifactRemoteState | null | undefined;
  notIn?: ReadonlyArray<ArtifactRemoteState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type ArtifactRevisionOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  sizeBytes?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
  version?: OrderDirection | null | undefined;
};
export type ReservoirArtifactDetailPageQuery$variables = {
  filter?: ArtifactRevisionFilter | null | undefined;
  id: string;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<ArtifactRevisionOrderBy> | null | undefined;
};
export type ReservoirArtifactDetailPageQuery$data = {
  readonly artifact: {
    readonly description: string | null | undefined;
    readonly entityId: string;
    readonly id: string;
    readonly latestVersion: {
      readonly items: ReadonlyArray<{
        readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
        readonly id: string;
        readonly sizeBytes: number | null | undefined;
        readonly state: ArtifactRevisionState;
        readonly version: string;
        readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionTableLatestRevisionFragment" | "BAIImportArtifactModalArtifactRevisionFragment">;
      }>;
    };
    readonly name: string;
    readonly pullingRevisions: {
      readonly items: ReadonlyArray<{
        readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
        readonly id: string;
        readonly state: ArtifactRevisionState;
        readonly " $fragmentSpreads": FragmentRefs<"BAIPullingArtifactRevisionAlertFragment">;
      }>;
      readonly totalCount: number;
    };
    readonly registry: {
      readonly name: string;
      readonly type: string;
      readonly url: string;
    } | null | undefined;
    readonly revisions: {
      readonly items: ReadonlyArray<{
        readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
        readonly id: string;
        readonly state: ArtifactRevisionState;
        readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactRevisionDeleteButtonFragment" | "BAIArtifactRevisionDownloadButtonFragment" | "BAIArtifactRevisionTableArtifactRevisionFragment" | "BAIDeleteArtifactRevisionsModalArtifactRevisionFragment" | "BAIImportArtifactModalArtifactRevisionFragment" | "ImportArtifactRevisionToFolderButtonFragment" | "ImportArtifactRevisionToFolderModalArtifactRevisionFragment">;
      }>;
      readonly totalCount: number;
    };
    readonly sourceRegistryType: string | null | undefined;
    readonly updatedAt: string;
    readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactTypeTokenFragment" | "BAIDeleteArtifactRevisionsModalArtifactFragment" | "BAIImportArtifactModalArtifactFragment">;
  } | null | undefined;
  readonly modelStoreProjects: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ImportArtifactRevisionToFolderModalModelStoreProjectsFragment">;
    }>;
  };
};
export type ReservoirArtifactDetailPageQuery = {
  response: ReservoirArtifactDetailPageQuery$data;
  variables: ReservoirArtifactDetailPageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "id"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v5 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "description",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "sourceRegistryType",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "url",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "updatedAt",
  "storageKey": null
},
v14 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "version": "DESC"
    },
    {
      "updatedAt": "DESC"
    }
  ]
},
v15 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "state": {
        "equals": "PULLING"
      }
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 50
  },
  (v14/*: any*/)
],
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v19 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  },
  (v14/*: any*/)
],
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "sizeBytes",
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "version",
  "storageKey": null
},
v22 = {
  "args": null,
  "kind": "FragmentSpread",
  "name": "BAIImportArtifactModalArtifactRevisionFragment"
},
v23 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
  },
  {
    "kind": "Variable",
    "name": "orderBy",
    "variableName": "orderBy"
  }
],
v24 = [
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
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "concreteType": "ArtifactImportProgress",
  "kind": "LinkedField",
  "name": "progress",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalBytes",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "downloadedBytes",
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ReservoirArtifactDetailPageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "artifact",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIArtifactTypeTokenFragment"
          },
          (v9/*: any*/),
          (v10/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRegistry",
            "kind": "LinkedField",
            "name": "registry",
            "plural": false,
            "selections": [
              (v8/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/)
            ],
            "storageKey": null
          },
          (v13/*: any*/),
          {
            "alias": "pullingRevisions",
            "args": (v15/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
            "plural": false,
            "selections": [
              (v16/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactRevision",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v6/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIPullingArtifactRevisionAlertFragment"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(filter:{\"state\":{\"equals\":\"PULLING\"}},limit:50,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
          },
          {
            "alias": "latestVersion",
            "args": (v19/*: any*/),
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
                  (v6/*: any*/),
                  (v20/*: any*/),
                  (v21/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v22/*: any*/),
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIArtifactRevisionTableLatestRevisionFragment"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
          },
          {
            "alias": null,
            "args": (v23/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
            "plural": false,
            "selections": [
              (v16/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactRevision",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v6/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIArtifactRevisionTableArtifactRevisionFragment"
                  },
                  (v22/*: any*/),
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIDeleteArtifactRevisionsModalArtifactRevisionFragment"
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIArtifactRevisionDeleteButtonFragment"
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIArtifactRevisionDownloadButtonFragment"
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "ImportArtifactRevisionToFolderButtonFragment"
                  },
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "ImportArtifactRevisionToFolderModalArtifactRevisionFragment"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIImportArtifactModalArtifactFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIDeleteArtifactRevisionsModalArtifactFragment"
          }
        ],
        "storageKey": null
      },
      {
        "alias": "modelStoreProjects",
        "args": (v24/*: any*/),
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
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v3/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Operation",
    "name": "ReservoirArtifactDetailPageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "artifact",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v11/*: any*/),
          (v9/*: any*/),
          (v10/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRegistry",
            "kind": "LinkedField",
            "name": "registry",
            "plural": false,
            "selections": [
              (v8/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              (v6/*: any*/)
            ],
            "storageKey": null
          },
          (v13/*: any*/),
          {
            "alias": "pullingRevisions",
            "args": (v15/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
            "plural": false,
            "selections": [
              (v16/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactRevision",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v6/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v25/*: any*/),
                  (v21/*: any*/),
                  (v26/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(filter:{\"state\":{\"equals\":\"PULLING\"}},limit:50,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
          },
          {
            "alias": "latestVersion",
            "args": (v19/*: any*/),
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
                  (v6/*: any*/),
                  (v20/*: any*/),
                  (v21/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v25/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
          },
          {
            "alias": null,
            "args": (v23/*: any*/),
            "concreteType": "ArtifactRevisionPage",
            "kind": "LinkedField",
            "name": "revisions",
            "plural": false,
            "selections": [
              (v16/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactRevision",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v6/*: any*/),
                  (v17/*: any*/),
                  (v18/*: any*/),
                  (v21/*: any*/),
                  (v20/*: any*/),
                  (v13/*: any*/),
                  (v26/*: any*/),
                  (v25/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": "modelStoreProjects",
        "args": (v24/*: any*/),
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
              (v7/*: any*/),
              (v8/*: any*/),
              (v6/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminProjects(filter:{\"type\":{\"equals\":\"MODEL_STORE\"}},limit:100)"
      }
    ]
  },
  "params": {
    "cacheID": "1c1d86269d2e20fb9f9d7890c1a073a1",
    "id": null,
    "metadata": {},
    "name": "ReservoirArtifactDetailPageQuery",
    "operationKind": "query",
    "text": "query ReservoirArtifactDetailPageQuery(\n  $id: UUID!\n  $offset: Int!\n  $limit: Int!\n  $filter: ArtifactRevisionFilter\n  $orderBy: [ArtifactRevisionOrderBy!]\n) {\n  artifact(id: $id) {\n    id\n    entityId\n    name\n    ...BAIArtifactTypeTokenFragment\n    description\n    sourceRegistryType\n    registry {\n      name\n      type\n      url\n      id\n    }\n    updatedAt\n    pullingRevisions: revisions(filter: {state: {equals: PULLING}}, orderBy: [{version: DESC}, {updatedAt: DESC}], limit: 50) {\n      totalCount\n      items {\n        id\n        state\n        desiredState\n        ...BAIPullingArtifactRevisionAlertFragment\n      }\n    }\n    latestVersion: revisions(limit: 1, orderBy: [{version: DESC}, {updatedAt: DESC}]) {\n      items {\n        id\n        sizeBytes\n        version\n        state\n        desiredState\n        ...BAIImportArtifactModalArtifactRevisionFragment\n        ...BAIArtifactRevisionTableLatestRevisionFragment\n      }\n    }\n    revisions(offset: $offset, limit: $limit, orderBy: $orderBy, filter: $filter) {\n      totalCount\n      items {\n        id\n        state\n        desiredState\n        ...BAIArtifactRevisionTableArtifactRevisionFragment\n        ...BAIImportArtifactModalArtifactRevisionFragment\n        ...BAIDeleteArtifactRevisionsModalArtifactRevisionFragment\n        ...BAIArtifactRevisionDeleteButtonFragment\n        ...BAIArtifactRevisionDownloadButtonFragment\n        ...ImportArtifactRevisionToFolderButtonFragment\n        ...ImportArtifactRevisionToFolderModalArtifactRevisionFragment\n      }\n    }\n    ...BAIImportArtifactModalArtifactFragment\n    ...BAIDeleteArtifactRevisionsModalArtifactFragment\n  }\n  modelStoreProjects: adminProjects(filter: {type: {equals: MODEL_STORE}}, limit: 100) {\n    items {\n      ...ImportArtifactRevisionToFolderModalModelStoreProjectsFragment\n      id\n    }\n  }\n}\n\nfragment BAIArtifactDescriptionsFragment on Artifact {\n  name\n  description\n  sourceRegistryType\n  registry {\n    type\n    url\n    id\n  }\n  ...BAIArtifactTypeTokenFragment\n}\n\nfragment BAIArtifactRevisionDeleteButtonFragment on ArtifactRevision {\n  state\n  desiredState\n}\n\nfragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {\n  state\n  desiredState\n}\n\nfragment BAIArtifactRevisionTableArtifactRevisionFragment on ArtifactRevision {\n  id\n  version\n  sizeBytes\n  state\n  updatedAt\n  ...BAIArtifactStatusBadgeFragment\n  ...BAIArtifactRevisionDownloadButtonFragment\n  ...BAIArtifactRevisionDeleteButtonFragment\n}\n\nfragment BAIArtifactRevisionTableLatestRevisionFragment on ArtifactRevision {\n  id\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n\nfragment BAIArtifactTypeTokenFragment on Artifact {\n  type\n}\n\nfragment BAIDeleteArtifactRevisionsModalArtifactFragment on Artifact {\n  id\n  ...BAIArtifactDescriptionsFragment\n}\n\nfragment BAIDeleteArtifactRevisionsModalArtifactRevisionFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n  sizeBytes\n  state\n  desiredState\n}\n\nfragment BAIImportArtifactModalArtifactFragment on Artifact {\n  id\n  entityId\n  name\n  ...BAIArtifactDescriptionsFragment\n}\n\nfragment BAIImportArtifactModalArtifactRevisionFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n  sizeBytes\n  state\n  desiredState\n}\n\nfragment BAIPullingArtifactRevisionAlertFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n\nfragment ImportArtifactRevisionToFolderButtonFragment on ArtifactRevision {\n  state\n  desiredState\n}\n\nfragment ImportArtifactRevisionToFolderModalArtifactRevisionFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n}\n\nfragment ImportArtifactRevisionToFolderModalModelStoreProjectsFragment on Project {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "90ef856a43baac62ce08e9d25be9d6f1";

export default node;
