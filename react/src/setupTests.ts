/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// jest-dom adds custom matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '../__test__/matchMedia.mock.cjs';
import '@testing-library/jest-dom';
// Expose `vi` under the global name `jest` so `@testing-library/dom`'s
// `waitFor` detects "Jest fake timers are active" and switches to its
// timer-aware polling path. Without this, tests that combine
// `vi.useFakeTimers()` with `await waitFor(...)` hang — waitFor's default
// polling uses `setTimeout`, which never fires under faked timers.
// (None of our test code references `jest.*` directly anymore; this is
// purely a `@testing-library/dom` integration hook.)
import { configure } from '@testing-library/react';
import { loadBAILanguage } from 'backend.ai-ui/locale/index';
import {
  MockPayloadGenerator,
  type MockResolver,
  type MockResolvers,
} from 'relay-test-utils';
import { beforeAll, vi } from 'vitest';

(globalThis as any).jest = vi;

type MockResolverContext = Parameters<MockResolver>[0];

// A UUID derived from `key`, so the same path gets the same value in every run.
const mockUUID = (key: string) => {
  let hex = '';
  for (let seed = 0; seed < 4; seed++) {
    let hash = 0x811c9dc5 ^ seed;
    for (let i = 0; i < key.length; i++) {
      hash = Math.imul(hash ^ key.charCodeAt(i), 0x01000193);
    }
    hex += (hash >>> 0).toString(16).padStart(8, '0');
  }
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
};

// `id` and `entityId` of one object share the UUID of the object's path.
const objectUUID = ({ path }: MockResolverContext) =>
  mockUUID((path ?? []).slice(0, -1).join('.'));

// Default mock values for the v2 scalars and the Node `id`
// (base64 of `<type name>:<uuid>`); a test's own resolver for a type wins. ADR 0036.
const v2MockResolvers: MockResolvers = {
  ID: (context) =>
    btoa(`${context.parentType ?? 'Node'}:${objectUUID(context)}`),
  UUID: (context) =>
    context.name === 'entityId'
      ? objectUUID(context)
      : mockUUID((context.path ?? []).join('.')),
  // Without `@relay_test_operation` every scalar is mocked as `String`.
  String: (context) =>
    context.name === 'entityId' ? objectUUID(context) : undefined,
  DateTime: () => '2026-01-31T00:00:00+00:00',
  Date: () => '2026-01-31',
  Decimal: () => '1.5',
  BigInt: () => 1024,
  JSON: () => ({}),
};

const generateMockPayload = MockPayloadGenerator.generate;
Object.assign(MockPayloadGenerator, {
  generate: (
    ...[operation, mockResolvers, options]: Parameters<
      typeof generateMockPayload
    >
  ) =>
    generateMockPayload(
      operation,
      { ...v2MockResolvers, ...mockResolvers },
      options,
    ),
});

// `waitFor`'s 1000ms default leaves almost no headroom: the ADR-0001
// project-prop-contract tests (`DeploymentSettingModal`, `FolderCreateModal`)
// measure 621–787ms on an idle 8-core dev box and 1502ms on a CI runner, where
// they intermittently failed with `expected [] to have a length of 1` — the
// Relay mutation had simply not been dispatched inside the window. Raising the
// budget cannot mask a real defect: a mutation that never fires still fails,
// just 5s later. `testTimeout` in vitest.config.ts is raised past this so the
// assertion's own diff surfaces instead of a bare test timeout. FR-3617.
configure({ asyncUtilTimeout: 5000 });

// jsdom implements `<dialog>` as an element but not its modal API; Astryx
// `Dialog` and the lab `Drawer` call showModal/show/close the moment they mount.
// Mirrors `packages/backend.ai-ui/setupTests.ts` — keep the two in step.
if (typeof HTMLDialogElement !== 'undefined') {
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & {
    showModal?: () => void;
    show?: () => void;
    close?: (returnValue?: string) => void;
  };
  if (typeof proto.showModal !== 'function') {
    proto.showModal = function showModal(this: HTMLDialogElement) {
      this.open = true;
    };
  }
  if (typeof proto.show !== 'function') {
    proto.show = function show(this: HTMLDialogElement) {
      this.open = true;
    };
  }
  if (typeof proto.close !== 'function') {
    proto.close = function close(
      this: HTMLDialogElement,
      returnValue?: string,
    ) {
      this.open = false;
      if (returnValue !== undefined) {
        this.returnValue = returnValue;
      }
      this.dispatchEvent(new Event('close'));
    };
  }
}

// Astryx reads `--duration-exit` on every press release; with it unset it reads
// each timing token, which jsdom resolves slowly (~5 s per click, #11472). 175ms
// is what core's default, `var(--duration-fast)`, resolves to. Mirrors
// `packages/backend.ai-ui/setupTests.ts`.
document.documentElement.style.setProperty('--duration-exit', '175ms');

globalThis.fetch = (input: RequestInfo | URL) =>
  Promise.reject(
    new Error(
      `Unit tests must not send real requests: stub fetch with vi.stubGlobal (ADR 0036). Called with ${String(input)}`,
    ),
  );

// BUI's catalogs are lazy chunks, `en` included; tests render without the
// provider that loads them.
beforeAll(() => loadBAILanguage('en'));
