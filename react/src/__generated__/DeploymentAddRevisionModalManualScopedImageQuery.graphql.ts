/**
 * @generated SignedSource<<ef0f3db0dc69f84bb728ec59975a49b0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ImageDesiredState = "PURGED" | "%future added value";
export type ImageState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ImageType = "COMPUTE" | "SERVICE" | "SYSTEM" | "%future added value";
export type ScopedImageFilter = {
  AND?: ReadonlyArray<ScopedImageFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedImageFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedImageFilter> | null | undefined;
  accelerators?: StringFilter | null | undefined;
  aliases?: ImageAliasRelationFilter | null | undefined;
  architecture?: StringFilter | null | undefined;
  configDigest?: StringFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  customized?: boolean | null | undefined;
  desiredState?: ImageDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  image?: StringFilter | null | undefined;
  isLocal?: boolean | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  lastUsedAt?: DateTimeFilter | null | undefined;
  name?: StringFilter | null | undefined;
  namespaceId?: UUIDFilter | null | undefined;
  project?: StringFilter | null | undefined;
  registryHost?: StringFilter | null | undefined;
  state?: ImageStateEnumFilter | null | undefined;
  tag?: StringFilter | null | undefined;
  type?: ImageTypeEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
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
export type ImageTypeEnumFilter = {
  equals?: ImageType | null | undefined;
  in?: ReadonlyArray<ImageType> | null | undefined;
  notEquals?: ImageType | null | undefined;
  notIn?: ReadonlyArray<ImageType> | null | undefined;
};
export type ImageDesiredStateEnumFilter = {
  equals?: ImageDesiredState | null | undefined;
  in?: ReadonlyArray<ImageDesiredState> | null | undefined;
  notEquals?: ImageDesiredState | null | undefined;
  notIn?: ReadonlyArray<ImageDesiredState> | null | undefined;
};
export type ImageStateEnumFilter = {
  equals?: ImageState | null | undefined;
  in?: ReadonlyArray<ImageState> | null | undefined;
  notEquals?: ImageState | null | undefined;
  notIn?: ReadonlyArray<ImageState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type ImageAliasRelationFilter = {
  every?: ImageAliasFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ImageAliasFilter | null | undefined;
  some?: ImageAliasFilter | null | undefined;
};
export type ImageAliasFilter = {
  alias?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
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
export type DeploymentAddRevisionModalManualScopedImageQuery$variables = {
  filter?: ScopedImageFilter | null | undefined;
  namespaceIds: ReadonlyArray<string>;
};
export type DeploymentAddRevisionModalManualScopedImageQuery$data = {
  readonly scopedImages: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type DeploymentAddRevisionModalManualScopedImageQuery = {
  response: DeploymentAddRevisionModalManualScopedImageQuery$data;
  variables: DeploymentAddRevisionModalManualScopedImageQuery$variables;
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
  "name": "namespaceIds"
},
v2 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  },
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "containerRegistryNamespaceIds",
        "variableName": "namespaceIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddRevisionModalManualScopedImageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "scopedImages",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Image",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/)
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
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "DeploymentAddRevisionModalManualScopedImageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "scopedImages",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Image",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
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
    "cacheID": "ccea5870229915354f777bda380e1173",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalManualScopedImageQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalManualScopedImageQuery(\n  $namespaceIds: [UUID!]!\n  $filter: ScopedImageFilter\n) {\n  scopedImages(scope: {containerRegistryNamespaceIds: $namespaceIds}, filter: $filter, limit: 1) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a116d024b2635ed8373147c8e18e155d";

export default node;
