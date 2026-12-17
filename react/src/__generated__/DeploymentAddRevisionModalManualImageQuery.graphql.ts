/**
 * @generated SignedSource<<6ccd9ce374ee9437a4817b8cfcf45437>>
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
export type ImageFilter = {
  accelerators?: StringFilter | null | undefined;
  architecture?: StringFilter | null | undefined;
  configDigest?: StringFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  customized?: boolean | null | undefined;
  desiredState?: ImageDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  image?: StringFilter | null | undefined;
  isLocal?: boolean | null | undefined;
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
export type DeploymentAddRevisionModalManualImageQuery$variables = {
  filter?: ImageFilter | null | undefined;
};
export type DeploymentAddRevisionModalManualImageQuery$data = {
  readonly publicImages: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type DeploymentAddRevisionModalManualImageQuery = {
  response: DeploymentAddRevisionModalManualImageQuery$data;
  variables: DeploymentAddRevisionModalManualImageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddRevisionModalManualImageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "publicImages",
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
              (v2/*: any*/)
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAddRevisionModalManualImageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ImagePage",
        "kind": "LinkedField",
        "name": "publicImages",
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
              (v2/*: any*/),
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
    "cacheID": "5aeddb63c8512fea57fce8185d34076d",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalManualImageQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalManualImageQuery(\n  $filter: ImageFilter\n) {\n  publicImages(filter: $filter, limit: 1) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "1c7679d74b37285c478ababa5d35cfef";

export default node;
