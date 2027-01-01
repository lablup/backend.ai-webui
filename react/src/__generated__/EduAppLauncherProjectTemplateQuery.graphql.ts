/**
 * @generated SignedSource<<ab3172c24edcb94a844353fdf5d4a8be>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionTemplateState = "DELETED" | "READY" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type ScopedSessionTemplateFilter = {
  AND?: ReadonlyArray<ScopedSessionTemplateFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedSessionTemplateFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedSessionTemplateFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  kernelGroups?: SessionTemplateKernelGroupRelationFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  sessionType?: SessionTypeEnumFilter | null | undefined;
  state?: SessionTemplateStateEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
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
export type SessionTypeEnumFilter = {
  equals?: SessionType | null | undefined;
  in?: ReadonlyArray<SessionType> | null | undefined;
  notEquals?: SessionType | null | undefined;
  notIn?: ReadonlyArray<SessionType> | null | undefined;
};
export type SessionTemplateStateEnumFilter = {
  equals?: SessionTemplateState | null | undefined;
  in?: ReadonlyArray<SessionTemplateState> | null | undefined;
  notEquals?: SessionTemplateState | null | undefined;
  notIn?: ReadonlyArray<SessionTemplateState> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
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
export type SessionTemplateKernelGroupRelationFilter = {
  every?: SessionTemplateKernelGroupFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: SessionTemplateKernelGroupFilter | null | undefined;
  some?: SessionTemplateKernelGroupFilter | null | undefined;
};
export type SessionTemplateKernelGroupFilter = {
  fieldId?: UUIDFilter | null | undefined;
  role?: StringFilter | null | undefined;
};
export type EduAppLauncherProjectTemplateQuery$variables = {
  filter?: ScopedSessionTemplateFilter | null | undefined;
  projectIds: ReadonlyArray<string>;
};
export type EduAppLauncherProjectTemplateQuery$data = {
  readonly scopedSessionTemplates: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly kernelGroups: ReadonlyArray<{
        readonly image: {
          readonly entityId: string;
        } | null | undefined;
        readonly resourceSlots: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
        readonly role: string;
      }>;
    }>;
  };
};
export type EduAppLauncherProjectTemplateQuery = {
  response: EduAppLauncherProjectTemplateQuery$data;
  variables: EduAppLauncherProjectTemplateQuery$variables;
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
  "name": "projectIds"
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
        "name": "projectIds",
        "variableName": "projectIds"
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
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "role",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "concreteType": "SessionTemplateResourceSlot",
  "kind": "LinkedField",
  "name": "resourceSlots",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "slotName",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "quantity",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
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
    "name": "EduAppLauncherProjectTemplateQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "SessionTemplatePage",
        "kind": "LinkedField",
        "name": "scopedSessionTemplates",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionTemplate",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "SessionTemplateKernelGroup",
                "kind": "LinkedField",
                "name": "kernelGroups",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Image",
                    "kind": "LinkedField",
                    "name": "image",
                    "plural": false,
                    "selections": [
                      (v3/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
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
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "EduAppLauncherProjectTemplateQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "SessionTemplatePage",
        "kind": "LinkedField",
        "name": "scopedSessionTemplates",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionTemplate",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "SessionTemplateKernelGroup",
                "kind": "LinkedField",
                "name": "kernelGroups",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Image",
                    "kind": "LinkedField",
                    "name": "image",
                    "plural": false,
                    "selections": [
                      (v3/*: any*/),
                      (v6/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v6/*: any*/)
                ],
                "storageKey": null
              },
              (v6/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "c86ae3629537acdd51335602a520dd92",
    "id": null,
    "metadata": {},
    "name": "EduAppLauncherProjectTemplateQuery",
    "operationKind": "query",
    "text": "query EduAppLauncherProjectTemplateQuery(\n  $projectIds: [UUID!]!\n  $filter: ScopedSessionTemplateFilter\n) {\n  scopedSessionTemplates(scope: {projectIds: $projectIds}, filter: $filter, limit: 1) {\n    items {\n      entityId\n      kernelGroups {\n        role\n        resourceSlots {\n          slotName\n          quantity\n        }\n        image {\n          entityId\n          id\n        }\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "dc341e4ad892f48d414e65f5a33012ef";

export default node;
