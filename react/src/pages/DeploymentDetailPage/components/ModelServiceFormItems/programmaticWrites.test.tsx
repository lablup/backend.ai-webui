/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import SharedMemoryFormItems from '../../../../components/SessionFormItems/SharedMemoryFormItems';
import { Form, type FormInstance } from '../../../../form-engine';
import ModelServiceHealthCheckFormItems from './ModelServiceHealthCheckFormItems';
import ServiceConfigurationFormItems from './ServiceConfigurationFormItems';
import { act, render, screen } from '@testing-library/react';
import { createRef, type ReactNode } from 'react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { value?: string }) =>
      options?.value ? `${key}:${options.value}` : key,
  }),
  Trans: ({ i18nKey }: { i18nKey?: string }) => i18nKey,
}));

// The form is rendered once, so a section updates only through its own items.
// Each test writes twice: the first write also flips the item's touched state,
// which re-renders it whatever it subscribes to.
const renderInForm = (section: ReactNode, initialValues: object) => {
  const formRef = createRef<FormInstance>();
  render(
    <Form ref={formRef} initialValues={initialValues}>
      {section}
    </Form>,
  );
  return (values: object) =>
    act(async () => formRef.current?.setFieldsValue(values));
};

describe('form sections after setFieldsValue', () => {
  it('shows the health check fields with the loaded values', async () => {
    const setFieldsValue = renderInForm(
      <ModelServiceHealthCheckFormItems namePrefix={[]} />,
      { enableHealthCheck: false },
    );
    const path = 'adminDeploymentPreset.modelDef.HealthCheckPath';
    expect(screen.queryByRole('textbox', { name: path })).toBeNull();

    await setFieldsValue({ enableHealthCheck: false, port: 8000 });
    await setFieldsValue({
      enableHealthCheck: true,
      healthCheck: { path: '/v1/health' },
    });

    expect(screen.getByRole('textbox', { name: path })).toHaveValue(
      '/v1/health',
    );
  });

  it('hides the shell field and relabels the command for an exec revision', async () => {
    const setFieldsValue = renderInForm(
      <ServiceConfigurationFormItems namePrefix={[]} />,
      { execution: 'shell', shell: '/bin/bash' },
    );
    const shell = { name: 'modelService.Shell' };
    expect(screen.getByRole('textbox', shell)).toBeInTheDocument();

    await setFieldsValue({ execution: 'shell', port: 8000 });
    await setFieldsValue({ execution: 'exec' });

    expect(screen.queryByRole('textbox', shell)).toBeNull();
    expect(
      screen.getByRole('textbox', { name: 'modelService.CommandArgvLabel' }),
    ).toBeInTheDocument();
  });

  it('updates the shared memory split', async () => {
    const setFieldsValue = renderInForm(<SharedMemoryFormItems />, {
      resource: { mem: '4g', shmem: '1g' },
      enabledAutomaticShmem: true,
    });
    await setFieldsValue({ resource: { mem: '4g', shmem: '2g' } });
    const before = screen.getByRole('img').getAttribute('aria-label');

    await setFieldsValue({ resource: { mem: '4g', shmem: '3g' } });

    expect(screen.getByRole('img').getAttribute('aria-label')).not.toBe(before);
  });
});
