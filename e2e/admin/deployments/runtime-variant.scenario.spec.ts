// Scenario tests of the Runtime variant feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Runtime variant scenarios',
  { tag: ['@runtime-variant'] },
  () => {
    test.fixme(
      'Admin can view the runtime variant list',
      {
        tag: ['@scenario', '@sc:runtime-variant.list'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can view a runtime variant detail',
      {
        tag: ['@scenario', '@sc:runtime-variant.view-detail'],
        annotation: [
          {
            type: 'route',
            description:
              '/admin/deployments/runtime-variants/:runtimeVariantId',
          },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
