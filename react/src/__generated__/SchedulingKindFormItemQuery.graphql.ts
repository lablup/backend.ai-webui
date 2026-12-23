/**
 * @generated SignedSource<<1378ac6597e1f19d4f975769b7999b64>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SchedulingKindFormItemQuery$variables = Record<PropertyKey, never>;
export type SchedulingKindFormItemQuery$data = {
  readonly agentSelectors: ReadonlyArray<{
    readonly name: string;
  }>;
  readonly schedulers: ReadonlyArray<{
    readonly name: string;
  }>;
};
export type SchedulingKindFormItemQuery = {
  response: SchedulingKindFormItemQuery$data;
  variables: SchedulingKindFormItemQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "name",
    "storageKey": null
  }
],
v1 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "SchedulerKind",
    "kind": "LinkedField",
    "name": "schedulers",
    "plural": true,
    "selections": (v0/*: any*/),
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "concreteType": "AgentSelectorKind",
    "kind": "LinkedField",
    "name": "agentSelectors",
    "plural": true,
    "selections": (v0/*: any*/),
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "SchedulingKindFormItemQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "SchedulingKindFormItemQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "2915d5a162ed37a7b47c3b3d1a67dcb0",
    "id": null,
    "metadata": {},
    "name": "SchedulingKindFormItemQuery",
    "operationKind": "query",
    "text": "query SchedulingKindFormItemQuery {\n  schedulers {\n    name\n  }\n  agentSelectors {\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "60f86b18e72f0046693c7c03ed543aeb";

export default node;
