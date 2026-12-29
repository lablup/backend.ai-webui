import DeploymentStatusCategoryControl from './DeploymentStatusCategoryControl';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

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
