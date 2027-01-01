/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// Runs on the real `actAsSupport`: what a tab gets while act-as is unsupported.
import ActAsBanner from '../components/ActAsBanner';
import {
  ACT_AS_HANDOFF_PARAM,
  adoptActAsHandoff,
  getActAsTarget,
  openActAsTab,
} from './actAs';
import { createBackendAIClient } from './loginSessionAuth';
import { render } from '@testing-library/react';
import { Client, ClientConfig } from 'backend.ai-client';

const SESSION_KEY = 'backendaiwebui.actAs';
const HANDOFF_KEY = 'backendaiwebui.actAs.handoff.nonce-1';
const TARGET = {
  userId: 'f38dea23-50fa-42a0-b5ae-338f5f4693f4',
  email: 'user@lablup.com',
  name: 'User',
};

const storedTab = () =>
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(TARGET));
const handoffTab = () => {
  localStorage.setItem(
    HANDOFF_KEY,
    JSON.stringify({ target: TARGET, createdAt: Date.now() }),
  );
  window.history.replaceState(null, '', `/?${ACT_AS_HANDOFF_PARAM}=nonce-1`);
};

describe('act-as while unsupported', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
    vi.stubGlobal('BackendAIClient', Client);
    vi.stubGlobal('BackendAIClientConfig', ClientConfig);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    ['a tab with a stored target', storedTab],
    ['a tab opened with a hand-off', handoffTab],
  ])('drops the target of %s and sends no header', (_name, arrange) => {
    arrange();

    adoptActAsHandoff();

    expect(getActAsTarget()).toBeNull();
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
    expect(localStorage.getItem(HANDOFF_KEY)).toBeNull();
    expect(window.location.search).toBe('');

    const { client } = createBackendAIClient(
      'admin@lablup.com',
      'password',
      'http://mock-manager',
    );
    const request = client.newSignedRequest('GET', '/folders', null);
    expect(request.headers.has('X-BackendAI-Act-As')).toBe(false);
  });

  it('draws no banner for a stored target', () => {
    storedTab();
    const { container } = render(<ActAsBanner />);
    expect(container).toBeEmptyDOMElement();
  });

  it('opens no act-as tab and writes nothing', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);

    expect(openActAsTab(TARGET)).toBe(false);
    expect(open).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
  });
});
