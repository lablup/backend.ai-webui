/**
 * @generated SignedSource<<3c4d3d77031f6c54b8227cc7b70d7ea5>>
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
export type useStartSessionCreateMutation$variables = {
  input: CreateSessionInput;
};
export type useStartSessionCreateMutation$data = {
  readonly createSession: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  };
};
export type useStartSessionCreateMutation = {
  response: useStartSessionCreateMutation$data;
  variables: useStartSessionCreateMutation$variables;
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
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "createSession",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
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
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useStartSessionCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useStartSessionCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "19d9a240c4fa422638c36d375533ca19",
    "id": null,
    "metadata": {},
    "name": "useStartSessionCreateMutation",
    "operationKind": "mutation",
    "text": "mutation useStartSessionCreateMutation(\n  $input: CreateSessionInput!\n) {\n  createSession(input: $input) {\n    id\n    entityId\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "a2e25ac6e719f2844aabc57930fae8ed";

export default node;
