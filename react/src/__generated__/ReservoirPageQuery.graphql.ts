/**
 * @generated SignedSource<<d17a78b5dd60535aef87ac9c118a284e>>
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
export type ArtifactState = "DELETED" | "READY" | "%future added value";
export type ArtifactType = "IMAGE" | "MODEL" | "PACKAGE" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminArtifactFilter = {
  AND?: ReadonlyArray<AdminArtifactFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminArtifactFilter> | null | undefined;
  OR?: ReadonlyArray<AdminArtifactFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  readonly?: boolean | null | undefined;
  registry?: ArtifactRegistryRelationFilter | null | undefined;
  registryId?: UUIDFilter | null | undefined;
  revisions?: ArtifactRevisionRelationFilter | null | undefined;
  scannedAt?: DateTimeFilter | null | undefined;
  sourceRegistryType?: StringFilter | null | undefined;
  state?: ArtifactStateEnumFilter | null | undefined;
  type?: ArtifactTypeEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type ArtifactTypeEnumFilter = {
  equals?: ArtifactType | null | undefined;
  in?: ReadonlyArray<ArtifactType> | null | undefined;
  notEquals?: ArtifactType | null | undefined;
  notIn?: ReadonlyArray<ArtifactType> | null | undefined;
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
export type ArtifactStateEnumFilter = {
  equals?: ArtifactState | null | undefined;
  in?: ReadonlyArray<ArtifactState> | null | undefined;
  notEquals?: ArtifactState | null | undefined;
  notIn?: ReadonlyArray<ArtifactState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type ArtifactRegistryRelationFilter = {
  every?: ArtifactRegistryFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ArtifactRegistryFilter | null | undefined;
  some?: ArtifactRegistryFilter | null | undefined;
};
export type ArtifactRegistryFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  credentialId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  name?: StringFilter | null | undefined;
  settings?: unknown | null | undefined;
  type?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  url?: StringFilter | null | undefined;
};
export type ArtifactRevisionRelationFilter = {
  every?: ArtifactRevisionFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ArtifactRevisionFilter | null | undefined;
  some?: ArtifactRevisionFilter | null | undefined;
};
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
export type EntityLabelRelationFilter = {
  every?: EntityLabelFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: EntityLabelFilter | null | undefined;
  some?: EntityLabelFilter | null | undefined;
};
export type EntityLabelFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  value?: StringFilter | null | undefined;
};
export type ArtifactOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  scannedAt?: OrderDirection | null | undefined;
  type?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type ReservoirPageQuery$variables = {
  filter?: AdminArtifactFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<ArtifactOrderBy> | null | undefined;
};
export type ReservoirPageQuery$data = {
  readonly adminArtifacts: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly revisions: {
        readonly items: ReadonlyArray<{
          readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
          readonly id: string;
          readonly state: ArtifactRevisionState;
          readonly " $fragmentSpreads": FragmentRefs<"BAIImportArtifactModalArtifactRevisionFragment">;
        }>;
      };
      readonly " $fragmentSpreads": FragmentRefs<"BAIActivateArtifactsModalArtifactsFragment" | "BAIArtifactTableArtifactFragment" | "BAIDeactivateArtifactsModalArtifactsFragment" | "BAIImportArtifactModalArtifactFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly huggingfaceRegistries: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"ScanArtifactModelsFromHuggingFaceModalRegistriesFragment">;
    }>;
  };
  readonly total: {
    readonly totalCount: number;
  };
};
export type ReservoirPageQuery = {
  response: ReservoirPageQuery$data;
  variables: ReservoirPageQuery$variables;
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
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = [
  {
    "createdAt": "DESC"
  }
],
v4 = {
  "defaultValue": (v3/*: any*/),
  "kind": "LocalArgument",
  "name": "orderBy"
},
v5 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "type": {
        "equals": "huggingface"
      }
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "name": "ASC"
      }
    ]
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
  "name": "totalCount",
  "storageKey": null
},
v8 = {
  "alias": "total",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "in": [
            "READY",
            "DELETED"
          ]
        }
      }
    },
    {
      "kind": "Literal",
      "name": "orderBy",
      "value": (v3/*: any*/)
    }
  ],
  "concreteType": "ArtifactPage",
  "kind": "LinkedField",
  "name": "adminArtifacts",
  "plural": false,
  "selections": [
    (v7/*: any*/)
  ],
  "storageKey": "adminArtifacts(filter:{\"state\":{\"in\":[\"READY\",\"DELETED\"]}},orderBy:[{\"createdAt\":\"DESC\"}])"
},
v9 = [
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
v10 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  },
  {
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
  }
],
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "version",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "sizeBytes",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ReservoirPageQuery",
    "selections": [
      {
        "alias": "huggingfaceRegistries",
        "args": (v5/*: any*/),
        "concreteType": "ArtifactRegistryPage",
        "kind": "LinkedField",
        "name": "adminArtifactRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ScanArtifactModelsFromHuggingFaceModalRegistriesFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifactRegistries(filter:{\"type\":{\"equals\":\"huggingface\"}},limit:100,orderBy:[{\"name\":\"ASC\"}])"
      },
      (v8/*: any*/),
      {
        "alias": null,
        "args": (v9/*: any*/),
        "concreteType": "ArtifactPage",
        "kind": "LinkedField",
        "name": "adminArtifacts",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Artifact",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIArtifactTableArtifactFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIImportArtifactModalArtifactFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIDeactivateArtifactsModalArtifactsFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIActivateArtifactsModalArtifactsFragment"
              },
              {
                "alias": null,
                "args": (v10/*: any*/),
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
                      (v11/*: any*/),
                      (v12/*: any*/),
                      {
                        "args": null,
                        "kind": "FragmentSpread",
                        "name": "BAIImportArtifactModalArtifactRevisionFragment"
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
              }
            ],
            "storageKey": null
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v4/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "ReservoirPageQuery",
    "selections": [
      {
        "alias": "huggingfaceRegistries",
        "args": (v5/*: any*/),
        "concreteType": "ArtifactRegistryPage",
        "kind": "LinkedField",
        "name": "adminArtifactRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              (v13/*: any*/),
              (v14/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifactRegistries(filter:{\"type\":{\"equals\":\"huggingface\"}},limit:100,orderBy:[{\"name\":\"ASC\"}])"
      },
      (v8/*: any*/),
      {
        "alias": null,
        "args": (v9/*: any*/),
        "concreteType": "ArtifactPage",
        "kind": "LinkedField",
        "name": "adminArtifacts",
        "plural": false,
        "selections": [
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Artifact",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              (v13/*: any*/),
              (v14/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "description",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "updatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "scannedAt",
                "storageKey": null
              },
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "sourceRegistryType",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactRegistry",
                "kind": "LinkedField",
                "name": "registry",
                "plural": false,
                "selections": [
                  (v14/*: any*/),
                  (v15/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "url",
                    "storageKey": null
                  },
                  (v6/*: any*/)
                ],
                "storageKey": null
              },
              (v15/*: any*/),
              {
                "alias": "latestVersion",
                "args": (v10/*: any*/),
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
                      (v16/*: any*/),
                      (v17/*: any*/),
                      (v11/*: any*/),
                      (v12/*: any*/),
                      {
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
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
              },
              {
                "alias": null,
                "args": (v10/*: any*/),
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
                      (v11/*: any*/),
                      (v12/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "fieldId",
                        "storageKey": null
                      },
                      (v16/*: any*/),
                      (v17/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "revisions(limit:1,orderBy:[{\"version\":\"DESC\"},{\"updatedAt\":\"DESC\"}])"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "9a66c02382c5a54885337d38adca4ac6",
    "id": null,
    "metadata": {},
    "name": "ReservoirPageQuery",
    "operationKind": "query",
    "text": "query ReservoirPageQuery(\n  $filter: AdminArtifactFilter\n  $orderBy: [ArtifactOrderBy!] = [{createdAt: DESC}]\n  $limit: Int!\n  $offset: Int!\n) {\n  huggingfaceRegistries: adminArtifactRegistries(filter: {type: {equals: \"huggingface\"}}, orderBy: [{name: ASC}], limit: 100) {\n    items {\n      id\n      ...ScanArtifactModelsFromHuggingFaceModalRegistriesFragment\n    }\n  }\n  total: adminArtifacts(orderBy: [{createdAt: DESC}], filter: {state: {in: [READY, DELETED]}}) {\n    totalCount\n  }\n  adminArtifacts(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      ...BAIArtifactTableArtifactFragment\n      ...BAIImportArtifactModalArtifactFragment\n      ...BAIDeactivateArtifactsModalArtifactsFragment\n      ...BAIActivateArtifactsModalArtifactsFragment\n      revisions(limit: 1, orderBy: [{version: DESC}, {updatedAt: DESC}]) {\n        items {\n          id\n          state\n          desiredState\n          ...BAIImportArtifactModalArtifactRevisionFragment\n        }\n      }\n    }\n  }\n}\n\nfragment BAIActivateArtifactsModalArtifactsFragment on Artifact {\n  id\n  entityId\n  name\n}\n\nfragment BAIArtifactDescriptionsFragment on Artifact {\n  name\n  description\n  sourceRegistryType\n  registry {\n    type\n    url\n    id\n  }\n  ...BAIArtifactTypeTokenFragment\n}\n\nfragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {\n  state\n  desiredState\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n\nfragment BAIArtifactTableArtifactFragment on Artifact {\n  id\n  entityId\n  name\n  description\n  updatedAt\n  scannedAt\n  state\n  sourceRegistryType\n  registry {\n    name\n    type\n    url\n    id\n  }\n  ...BAIArtifactTypeTokenFragment\n  latestVersion: revisions(limit: 1, orderBy: [{version: DESC}, {updatedAt: DESC}]) {\n    items {\n      id\n      version\n      sizeBytes\n      state\n      desiredState\n      ...BAIArtifactStatusBadgeFragment\n      ...BAIArtifactRevisionDownloadButtonFragment\n    }\n  }\n}\n\nfragment BAIArtifactTypeTokenFragment on Artifact {\n  type\n}\n\nfragment BAIDeactivateArtifactsModalArtifactsFragment on Artifact {\n  id\n  entityId\n  name\n}\n\nfragment BAIImportArtifactModalArtifactFragment on Artifact {\n  id\n  entityId\n  name\n  ...BAIArtifactDescriptionsFragment\n}\n\nfragment BAIImportArtifactModalArtifactRevisionFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n  sizeBytes\n  state\n  desiredState\n}\n\nfragment ScanArtifactModelsFromHuggingFaceModalRegistriesFragment on ArtifactRegistry {\n  id\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "abfbbcc4c232de40d9419f4e3c305163";

export default node;
