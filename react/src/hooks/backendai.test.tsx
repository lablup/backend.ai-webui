/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import deviceMetadata from '../../../resources/device_metadata.json';
// import json
import schema from '../../../resources/device_metadata.schema.json';
import '../../__test__/matchMedia.mock.js';
import {
  knownAcceleratorResourceSlotNames,
  baseResourceSlotNames,
  useResourceSlotsDetails,
} from './backendai';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import Ajv from 'ajv';
import * as _ from 'lodash-es';
import type { ReactNode } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const ajv = new Ajv();

describe('deviceMetadata JSON Schema Validation', () => {
  it('should include all known accelerator names and base resource names', () => {
    const strictSchema = _.cloneDeep(schema);

    // @ts-ignore
    strictSchema.properties.deviceInfo.required = [
      ...knownAcceleratorResourceSlotNames,
      ...baseResourceSlotNames,
    ];

    const validate = ajv.compile(strictSchema);
    const valid = validate(deviceMetadata);
    if (!valid) {
      console.error(validate.errors);
    }
    expect(valid).toBe(true);
  });
});

describe('useResourceSlotsDetails binary format', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a bytes slot in binary units even when the server flag is false', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ deviceInfo: {} }),
      })),
    );
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        ResourceSlotTypePage: () => ({
          items: [
            {
              slotName: 'mem',
              slotType: 'BYTES',
              numberFormatBinary: false,
              numberFormatRoundLength: 2,
            },
            {
              slotName: 'cpu',
              slotType: 'COUNT',
              numberFormatBinary: false,
              numberFormatRoundLength: 0,
            },
          ],
        }),
      }),
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <RelayEnvironmentProvider environment={environment}>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </RelayEnvironmentProvider>
    );
    const { result } = renderHook(() => useResourceSlotsDetails(), { wrapper });
    await waitFor(() => expect(result.current.resourceSlotsInRG).toBeDefined());
    expect(result.current.resourceSlotsInRG?.mem?.number_format?.binary).toBe(
      true,
    );
    expect(result.current.resourceSlotsInRG?.cpu?.number_format?.binary).toBe(
      false,
    );
  });
});
