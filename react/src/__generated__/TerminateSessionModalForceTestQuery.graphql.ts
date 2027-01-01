/**
 * @generated SignedSource<<82ac4e8fe95625b95b1e701bc15397d3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type TerminateSessionModalForceTestQuery$variables = Record<PropertyKey, never>;
export type TerminateSessionModalForceTestQuery$data = {
  readonly first: {
    readonly " $fragmentSpreads": FragmentRefs<"TerminateSessionModalFragment">;
  } | null | undefined;
  readonly second: {
    readonly " $fragmentSpreads": FragmentRefs<"TerminateSessionModalFragment">;
  } | null | undefined;
};
export type TerminateSessionModalForceTestQuery = {
  response: TerminateSessionModalForceTestQuery$data;
  variables: TerminateSessionModalForceTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000001"
  }
],
v1 = [
  {
    "args": null,
    "kind": "FragmentSpread",
    "name": "TerminateSessionModalFragment"
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000002"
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
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v6 = [
  (v3/*: any*/),
  (v4/*: any*/),
  (v5/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "state",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "desiredState",
    "storageKey": null
  },
  {
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "limit",
        "value": 100
      }
    ],
    "concreteType": "KernelPage",
    "kind": "LinkedField",
    "name": "kernels",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Kernel",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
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
            "name": "containerId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Agent",
            "kind": "LinkedField",
            "name": "agent",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v3/*: any*/)
            ],
            "storageKey": null
          },
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "storageKey": "kernels(limit:100)"
  }
],
v7 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Session"
},
v8 = {
  "enumValues": [
    "RUNNING",
    "STOPPED",
    "TERMINATED"
  ],
  "nullable": false,
  "plural": false,
  "type": "SessionDesiredState"
},
v9 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v10 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v11 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "KernelPage"
},
v12 = {
  "enumValues": null,
  "nullable": false,
  "plural": true,
  "type": "Kernel"
},
v13 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "Agent"
},
v14 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v15 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v16 = {
  "enumValues": [
    "PENDING",
    "RESERVED",
    "PREPARING",
    "CREATING",
    "RUNNING",
    "STOPPING",
    "STOPPED",
    "TERMINATING",
    "TERMINATED",
    "CANCELLED"
  ],
  "nullable": false,
  "plural": false,
  "type": "SessionState"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "TerminateSessionModalForceTestQuery",
    "selections": [
      {
        "alias": "first",
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": (v1/*: any*/),
        "storageKey": "session(id:\"00000000-0000-4000-8000-000000000001\")"
      },
      {
        "alias": "second",
        "args": (v2/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": (v1/*: any*/),
        "storageKey": "session(id:\"00000000-0000-4000-8000-000000000002\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "TerminateSessionModalForceTestQuery",
    "selections": [
      {
        "alias": "first",
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": (v6/*: any*/),
        "storageKey": "session(id:\"00000000-0000-4000-8000-000000000001\")"
      },
      {
        "alias": "second",
        "args": (v2/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": (v6/*: any*/),
        "storageKey": "session(id:\"00000000-0000-4000-8000-000000000002\")"
      }
    ]
  },
  "params": {
    "cacheID": "30a33ec279a362c5ad326ce265819ed8",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "first": (v7/*: any*/),
        "first.desiredState": (v8/*: any*/),
        "first.entityId": (v9/*: any*/),
        "first.id": (v10/*: any*/),
        "first.kernels": (v11/*: any*/),
        "first.kernels.items": (v12/*: any*/),
        "first.kernels.items.agent": (v13/*: any*/),
        "first.kernels.items.agent.entityId": (v9/*: any*/),
        "first.kernels.items.agent.id": (v10/*: any*/),
        "first.kernels.items.agent.name": (v14/*: any*/),
        "first.kernels.items.containerId": (v15/*: any*/),
        "first.kernels.items.fieldId": (v9/*: any*/),
        "first.kernels.items.id": (v10/*: any*/),
        "first.name": (v14/*: any*/),
        "first.state": (v16/*: any*/),
        "second": (v7/*: any*/),
        "second.desiredState": (v8/*: any*/),
        "second.entityId": (v9/*: any*/),
        "second.id": (v10/*: any*/),
        "second.kernels": (v11/*: any*/),
        "second.kernels.items": (v12/*: any*/),
        "second.kernels.items.agent": (v13/*: any*/),
        "second.kernels.items.agent.entityId": (v9/*: any*/),
        "second.kernels.items.agent.id": (v10/*: any*/),
        "second.kernels.items.agent.name": (v14/*: any*/),
        "second.kernels.items.containerId": (v15/*: any*/),
        "second.kernels.items.fieldId": (v9/*: any*/),
        "second.kernels.items.id": (v10/*: any*/),
        "second.name": (v14/*: any*/),
        "second.state": (v16/*: any*/)
      }
    },
    "name": "TerminateSessionModalForceTestQuery",
    "operationKind": "query",
    "text": "query TerminateSessionModalForceTestQuery {\n  first: session(id: \"00000000-0000-4000-8000-000000000001\") {\n    ...TerminateSessionModalFragment\n    id\n  }\n  second: session(id: \"00000000-0000-4000-8000-000000000002\") {\n    ...TerminateSessionModalFragment\n    id\n  }\n}\n\nfragment TerminateSessionModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8ebdc8c93a5d3a98973e5de51d1fc706";

export default node;
