import { useAccessibleProjects } from './useAccessibleProjects';
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface TestLogger {
  calls: Array<string>;
  warn(message: string): void;
  error(message: string): void;
}

const logger: TestLogger = {
  // Like the real Logger, the methods read `this`.
  calls: [] as Array<string>,
  warn(this: TestLogger, message: string) {
    this.calls.push(`warn:${message}`);
  },
  error(this: TestLogger, message: string) {
    this.calls.push(`error:${message}`);
  },
};

let queryData: Record<string, unknown> = {};

vi.mock('backend.ai-ui', () => ({
  useBAILogger: () => ({ logger }),
}));
vi.mock('react-relay', () => ({
  graphql: () => ({}),
  useLazyLoadQuery: () => queryData,
}));
vi.mock('.', () => ({
  useCurrentDomain: () => ({ name: 'default', id: 'domain-id' }),
}));
vi.mock('./backendai', () => ({ useCurrentUserRole: () => 'user' }));
vi.mock('./useWebUIConfig', () => ({
  useEffectiveLoginConfig: () => ({ blockList: [] }),
}));

const project = (name: string, type = 'GENERAL') => ({
  id: name,
  entityId: name,
  name,
  type,
  resourcePolicy: null,
});

describe('useAccessibleProjects', () => {
  beforeEach(() => {
    logger.calls = [];
  });

  it('lists no project and logs when a field fails, without throwing', () => {
    queryData = {
      my0: {
        ok: false,
        errors: [{ extensions: { code: 'project_search_internal' } }],
      },
    };
    const { result } = renderHook(() => useAccessibleProjects());
    expect(result.current.accessibleProjects).toEqual([]);
    expect(result.current.groups).toEqual([]);
    expect(logger.calls).toEqual(['error:myProjects was not read']);
  });

  it('logs a refusal as a warning', () => {
    queryData = {
      my0: {
        ok: false,
        errors: [{ extensions: { code: 'project_search_forbidden' } }],
      },
    };
    renderHook(() => useAccessibleProjects());
    expect(logger.calls).toEqual(['warn:myProjects was not read']);
  });

  it('joins the pages and hides the personal project', () => {
    queryData = {
      my0: {
        ok: true,
        value: { totalCount: 2, items: [project('a')] },
      },
      my1: {
        ok: true,
        value: { totalCount: 2, items: [project('me', 'PERSONAL')] },
      },
    };
    const { result } = renderHook(() => useAccessibleProjects());
    expect(result.current.accessibleProjects.map((p) => p.name)).toEqual(['a']);
    expect(result.current.personalProject?.name).toBe('me');
    expect(logger.calls).toEqual([]);
  });
});
