/**
 * The tab scope is sent as a real `DeploymentFilter` on a list's first query,
 * so its shape has to match what the manager accepts.
 */
import DeploymentStatusCategoryControl, {
  DEPLOYMENT_STATUS_CATEGORIES,
  deploymentStatusCategoryFilter,
  deploymentStatusCategoryOf,
} from './DeploymentStatusCategoryControl';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('deploymentStatusCategoryFilter', () => {
  it('scopes Terminated with `in` and no replica condition', () => {
    expect(deploymentStatusCategoryFilter('finished')).toEqual({
      status: { in: ['STOPPED'] },
    });
  });

  it('scopes Serving to a desired replica count of 1 or more', () => {
    expect(deploymentStatusCategoryFilter('serving')).toEqual({
      status: { notIn: ['STOPPED'] },
      desiredReplicas: { greaterThanOrEqual: 1 },
    });
  });

  it('scopes Paused to a desired replica count of 0', () => {
    expect(deploymentStatusCategoryFilter('paused')).toEqual({
      status: { notIn: ['STOPPED'] },
      desiredReplicas: { equals: 0 },
    });
  });
});

describe('deploymentStatusCategoryOf', () => {
  it('reads every tab back from its own filter', () => {
    for (const category of DEPLOYMENT_STATUS_CATEGORIES) {
      expect(
        deploymentStatusCategoryOf({
          name: { contains: 'llama' },
          ...deploymentStatusCategoryFilter(category),
        }),
      ).toBe(category);
    }
  });

  it('reads a filter saved before the Paused tab as Serving', () => {
    expect(deploymentStatusCategoryOf({ status: { notIn: ['STOPPED'] } })).toBe(
      'serving',
    );
  });

  it('falls back to Serving for a filter with no scope', () => {
    expect(deploymentStatusCategoryOf(undefined)).toBe('serving');
    expect(deploymentStatusCategoryOf({ name: { contains: 'x' } })).toBe(
      'serving',
    );
  });
});

describe('DeploymentStatusCategoryControl', () => {
  it('names the group of tabs', () => {
    render(
      <DeploymentStatusCategoryControl value="serving" onChange={() => {}} />,
    );
    expect(
      screen.getByRole('radiogroup', { name: 'general.Status' }),
    ).toBeInTheDocument();
  });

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
