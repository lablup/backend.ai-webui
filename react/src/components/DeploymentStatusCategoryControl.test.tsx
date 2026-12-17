/**
 * The tab scope is sent as part of a real `ScopedDeploymentFilter` on a list's
 * first query, so its shape has to match what the server accepts.
 */
import DeploymentStatusCategoryControl, {
  ADMIN_DEPLOYMENT_FILTER_KEYS,
  DEPLOYMENT_FILTER_KEYS,
  sanitizeDeploymentFilter,
  splitDeploymentFilter,
  DEPLOYMENT_STATUS_CATEGORIES,
  deploymentStatusCategoryFilter,
  deploymentStatusCategoryOf,
  omitDeploymentStatusCategoryScope,
} from './DeploymentStatusCategoryControl';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('deploymentStatusCategoryFilter', () => {
  it('scopes Terminated to the terminate request', () => {
    expect(deploymentStatusCategoryFilter('finished')).toEqual({
      desiredState: { equals: 'TERMINATED' },
    });
  });

  it('scopes Serving to a replica count of 1 or more', () => {
    expect(deploymentStatusCategoryFilter('serving')).toEqual({
      desiredState: { equals: 'READY' },
      replicaCount: { greaterThanOrEqual: 1 },
    });
  });

  it('scopes Paused to a replica count of 0', () => {
    expect(deploymentStatusCategoryFilter('paused')).toEqual({
      desiredState: { equals: 'READY' },
      replicaCount: { equals: 0 },
    });
  });
});

describe('deploymentStatusCategoryOf', () => {
  it('reads every tab back from its own filter', () => {
    for (const category of DEPLOYMENT_STATUS_CATEGORIES) {
      expect(
        deploymentStatusCategoryOf({
          ...deploymentStatusCategoryFilter(category),
        }),
      ).toBe(category);
    }
  });

  it('falls back to Serving for a filter with no scope', () => {
    expect(deploymentStatusCategoryOf(undefined)).toBe('serving');
    expect(deploymentStatusCategoryOf({})).toBe('serving');
  });
});

describe('omitDeploymentStatusCategoryScope', () => {
  it('keeps the user conditions and drops the tab scope', () => {
    expect(
      omitDeploymentStatusCategoryScope({
        name: { contains: 'llama' },
        ...deploymentStatusCategoryFilter('serving'),
      }),
    ).toEqual({ name: { contains: 'llama' } });
  });

  it('drops the keys a filter saved before v2 used', () => {
    expect(
      omitDeploymentStatusCategoryScope({
        name: { contains: 'llama' },
        status: { in: ['STOPPED'] },
        desiredReplicas: { equals: 0 },
      }),
    ).toEqual({ name: { contains: 'llama' } });
  });

  it('returns undefined for no filter', () => {
    expect(omitDeploymentStatusCategoryScope(null)).toBeUndefined();
  });
});

describe('DeploymentStatusCategoryControl', () => {
  it('names each tab by its label and describes it with the help text', () => {
    render(
      <DeploymentStatusCategoryControl value="serving" onChange={() => {}} />,
    );
    const serving = screen.getByRole('radio', { name: 'deployment.Serving' });
    expect(serving).toBeChecked();
    expect(serving).toHaveAccessibleDescription('deployment.ServingTooltip');
    expect(
      screen.getByRole('radio', { name: 'deployment.Paused' }),
    ).toHaveAccessibleDescription('deployment.PausedTooltip');
    const terminated = screen.getByRole('radio', {
      name: 'deployment.status.Terminated',
    });
    expect(terminated).not.toBeChecked();
    expect(terminated).not.toHaveAccessibleDescription();
  });
});

describe('sanitizeDeploymentFilter', () => {
  it('drops the keys the v2 filter no longer has', () => {
    expect(
      sanitizeDeploymentFilter(
        { name: { contains: 'a' }, endpointUrl: { contains: 'b' } },
        DEPLOYMENT_FILTER_KEYS,
      ),
    ).toEqual({ name: { contains: 'a' } });
  });

  it('keeps nested keys and cleans the combinators', () => {
    expect(
      sanitizeDeploymentFilter(
        {
          replicas: { some: { state: { equals: 'RUNNING' } } },
          OR: [{ destroyedAt: { before: 'x' } }, { terminatedAt: {} }],
          NOT: [{ createdUserId: { equals: 'u' } }],
        },
        ADMIN_DEPLOYMENT_FILTER_KEYS,
      ),
    ).toEqual({
      replicas: { some: { state: { equals: 'RUNNING' } } },
      OR: [{ terminatedAt: {} }],
    });
  });

  it('drops the replica status keys of the old API', () => {
    expect(
      sanitizeDeploymentFilter(
        { replicas: { some: { status: { equals: 'RUNNING' } } } },
        ADMIN_DEPLOYMENT_FILTER_KEYS,
      ),
    ).toBeUndefined();
  });
});

describe('splitDeploymentFilter', () => {
  it.each(['serving', 'paused', 'finished'] as const)(
    'keeps the %s tab while the user conditions change',
    (category) => {
      const { statusCategory, userFilter } = splitDeploymentFilter(
        {
          ...deploymentStatusCategoryFilter(category),
          name: { contains: 'a' },
          endpointUrl: { contains: 'b' },
        },
        ADMIN_DEPLOYMENT_FILTER_KEYS,
      );
      expect(statusCategory).toBe(category);
      expect(userFilter).toEqual({ name: { contains: 'a' } });
    },
  );
});
