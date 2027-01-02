/**
 * @generated SignedSource<<84037ad3bb055e32f3f5ffe952c4c026>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AgentSelectionPolicy = "PREFERRED" | "STRICT" | "%future added value";
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type IngressPortEnforcement = "PREFERRED" | "STRICT" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type CreateSessionInput = {
  agentIds?: ReadonlyArray<string> | null | undefined;
  agentSelectionPolicy?: AgentSelectionPolicy | null | undefined;
  batch?: SessionBatchInput | null | undefined;
  bootstrapScript?: string | null | undefined;
  callbackUrl?: string | null | undefined;
  clusterMode?: ClusterMode | null | undefined;
  clusterSize?: number | null | undefined;
  dependencies?: ReadonlyArray<string> | null | undefined;
  deviceModelId?: string | null | undefined;
  environ?: ReadonlyArray<KernelGroupEnvironInput> | null | undefined;
  imageId?: string | null | undefined;
  ingressFrontends?: ReadonlyArray<SessionIngressFrontendInput> | null | undefined;
  interpolation?: ServiceArgumentInterpolationInput | null | undefined;
  isPreemptible?: boolean | null | undefined;
  kernelGroups?: ReadonlyArray<CreateSessionKernelGroupInput> | null | undefined;
  mounts?: ReadonlyArray<KernelGroupVFolderMountInput> | null | undefined;
  name?: string | null | undefined;
  networkId?: string | null | undefined;
  preopenPorts?: ReadonlyArray<number> | null | undefined;
  priority?: number | null | undefined;
  projectId: string;
  recipe?: RecipeStartInput | null | undefined;
  resourceGroupId?: string | null | undefined;
  resources?: ReadonlyArray<KernelGroupResourceSlotInput> | null | undefined;
  runsImageCommand?: boolean | null | undefined;
  sessionGroupId?: string | null | undefined;
  sessionTemplateId?: string | null | undefined;
  sessionType?: SessionType | null | undefined;
  shmem?: BinarySizeInput | null | undefined;
  tag?: string | null | undefined;
  tier?: number | null | undefined;
  userId?: string | null | undefined;
};
export type KernelGroupResourceSlotInput = {
  quantity: string;
  slotName: string;
};
export type BinarySizeInput = {
  expr: string;
};
export type KernelGroupEnvironInput = {
  key: string;
  value: string;
};
export type KernelGroupVFolderMountInput = {
  mountDestination?: string | null | undefined;
  mountPermission?: VFolderMountPermission | null | undefined;
  subpath?: string | null | undefined;
  vfolderId: string;
};
export type SessionIngressFrontendInput = {
  appName: string;
  ingressGatewayGroupId: string;
  port?: number | null | undefined;
  portEnforcement?: IngressPortEnforcement | null | undefined;
  subdomain?: string | null | undefined;
};
export type CreateSessionKernelGroupInput = {
  bootstrapScript?: string | null | undefined;
  deviceModelId?: string | null | undefined;
  environ?: ReadonlyArray<KernelGroupEnvironInput> | null | undefined;
  imageId?: string | null | undefined;
  mounts?: ReadonlyArray<KernelGroupVFolderMountInput> | null | undefined;
  preopenPorts?: ReadonlyArray<number> | null | undefined;
  replicaCount?: number | null | undefined;
  resources?: ReadonlyArray<KernelGroupResourceSlotInput> | null | undefined;
  role: string;
  shmem?: BinarySizeInput | null | undefined;
};
export type ServiceArgumentInterpolationInput = {
  delimiters: ReadonlyArray<ServiceArgumentInterpolationDelimiterInput>;
};
export type ServiceArgumentInterpolationDelimiterInput = {
  end: string;
  start: string;
};
export type SessionBatchInput = {
  startsAt?: string | null | undefined;
  startupCommand: string;
  timeoutSec?: number | null | undefined;
};
export type RecipeStartInput = {
  configurationId?: string | null | undefined;
  deviceModelId?: string | null | undefined;
  inputs?: unknown | null | undefined;
  recipeId: string;
  revisionId?: string | null | undefined;
};
export type EduAppLauncherCreateMutation$variables = {
  input: CreateSessionInput;
};
export type EduAppLauncherCreateMutation$data = {
  readonly createSession: {
    readonly entityId: string;
  };
};
export type EduAppLauncherCreateMutation = {
  response: EduAppLauncherCreateMutation$data;
  variables: EduAppLauncherCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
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
    "name": "EduAppLauncherCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "createSession",
        "plural": false,
        "selections": [
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "EduAppLauncherCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "createSession",
        "plural": false,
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
    ]
  },
  "params": {
    "cacheID": "f72607639bb20752f7788e823768c992",
    "id": null,
    "metadata": {},
    "name": "EduAppLauncherCreateMutation",
    "operationKind": "mutation",
    "text": "mutation EduAppLauncherCreateMutation(\n  $input: CreateSessionInput!\n) {\n  createSession(input: $input) {\n    entityId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "a859eb40972912a2a55e68b158451d0f";

export default node;
