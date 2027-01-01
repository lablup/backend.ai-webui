/**
 * @generated SignedSource<<72f927e2cde38da18d042497e9ce52e2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StartSessionAppInput = {
  arguments?: ReadonlyArray<SessionAppArgumentInput> | null | undefined;
  environ?: ReadonlyArray<SessionAppEnvironInput> | null | undefined;
  name: string;
};
export type SessionAppArgumentInput = {
  name: string;
  values?: ReadonlyArray<string> | null | undefined;
};
export type SessionAppEnvironInput = {
  key: string;
  value: string;
};
export type useBackendAIAppLauncherStartMutation$variables = {
  input: StartSessionAppInput;
  sessionId: string;
};
export type useBackendAIAppLauncherStartMutation$data = {
  readonly startSessionApp: {
    readonly fieldId: string;
  };
};
export type useBackendAIAppLauncherStartMutation = {
  response: useBackendAIAppLauncherStartMutation$data;
  variables: useBackendAIAppLauncherStartMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "sessionId"
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      },
      {
        "kind": "Variable",
        "name": "sessionId",
        "variableName": "sessionId"
      }
    ],
    "concreteType": "SessionAppRequest",
    "kind": "LinkedField",
    "name": "startSessionApp",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "fieldId",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "useBackendAIAppLauncherStartMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "useBackendAIAppLauncherStartMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "1f59248e88aa9a84493962609650c4dd",
    "id": null,
    "metadata": {},
    "name": "useBackendAIAppLauncherStartMutation",
    "operationKind": "mutation",
    "text": "mutation useBackendAIAppLauncherStartMutation(\n  $sessionId: UUID!\n  $input: StartSessionAppInput!\n) {\n  startSessionApp(sessionId: $sessionId, input: $input) {\n    fieldId\n  }\n}\n"
  }
};
})();

(node as any).hash = "1f16db28bc1f189013037f88f7d896ad";

export default node;
