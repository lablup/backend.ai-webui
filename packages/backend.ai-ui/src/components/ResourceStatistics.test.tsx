/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { setMaxDecimalPlaces } from '../helper/formatNumber';
import ResourceStatistics, { processMemoryValue } from './ResourceStatistics';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

const slot = (current: number, title: string) => ({
  used: { current },
  free: { current },
  metadata: { title, displayUnit: 'GiB' },
});

const renderCard = () =>
  render(
    <ResourceStatistics
      displayType="used"
      resourceData={{
        cpu: slot(2.34567, 'CPU'),
        memory: slot(processMemoryValue(1.23456 * 1024 ** 3, 'GiB'), 'Memory'),
        accelerators: [{ key: 'cuda.shares', ...slot(0.56789, 'fGPU') }],
      }}
    />,
  );

describe('ResourceStatistics decimal places', () => {
  afterEach(() => setMaxDecimalPlaces(undefined));

  it.each([
    ['the setting of 3', 3, ['2.346', '1.235', '0.568']],
    ['no setting', undefined, ['2.35', '1.23', '0.57']],
    ['the setting of 0', 0, ['2', '1', '1']],
  ])('shows values by %s', (_name, setting, shown) => {
    setMaxDecimalPlaces(setting);
    renderCard();
    shown.forEach((value) =>
      expect(screen.getAllByText(value).length).toBeGreaterThan(0),
    );
  });
});
