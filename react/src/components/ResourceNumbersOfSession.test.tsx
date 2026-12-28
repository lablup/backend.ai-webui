/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourceNumbersOfSession } from './ResourceNumbersOfSession';
import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import { BAIMetaDataProvider, BAIResourceSlotsProvider } from 'backend.ai-ui';

vi.mock('../hooks/backendai', () => ({
  useResourceSlotsDetails: () => ({ mergedResourceSlots: {} }),
}));

const slot = (name: string, binary: boolean, unit: string) => ({
  slot_name: name,
  description: name,
  human_readable_name: name,
  display_unit: unit,
  number_format: { binary, round_length: 2 },
  display_icon: '',
});

const renderChips = (acceleratorType: string, accelerator: number) =>
  render(
    <BAIMetaDataProvider>
      <BAIResourceSlotsProvider
        resourceSlots={{
          'cuda.mem': slot('cuda.mem', true, 'GiB'),
          'cuda.shares': slot('cuda.shares', false, 'fGPU'),
        }}
      >
        <ResourceNumbersOfSession
          resource={{ acceleratorType, accelerator } as never}
          containerCount={2}
        />
      </BAIResourceSlotsProvider>
    </BAIMetaDataProvider>,
  );

describe('ResourceNumbersOfSession accelerator of a form value', () => {
  it.each([
    ['cuda.mem', 16, /[^\d.]32\s*GiB$/],
    ['cuda.shares', 1.5, /[^\d.]3\s*fGPU$/],
  ])('shows %s %s for two containers', (type, amount, text) => {
    const { container } = renderChips(type, amount);

    expect(container.textContent?.trim()).toMatch(text);
  });
});
