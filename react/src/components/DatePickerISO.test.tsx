/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import DatePickerISO from './DatePickerISO';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';

const typeDate = async (text: string) => {
  const user = userEvent.setup();
  const date = screen.getByRole('combobox', { name: 'Session Starts' });
  await user.clear(date);
  await user.type(date, text);
  await user.tab();
  return date;
};

describe('DatePickerISO', () => {
  const renderPicker = () => {
    const onChange = vi.fn();
    const onEntryErrorChange = vi.fn();
    render(
      <DatePickerISO
        label="Session Starts"
        value="2027-03-10T10:00:00"
        localFormat
        disabledDate={(date) => date.isBefore(dayjs('2027-03-01'))}
        onChange={onChange}
        onEntryErrorChange={onEntryErrorChange}
      />,
    );
    return { onChange, onEntryErrorChange };
  };

  it('reports a typed date that disabledDate rules out, and keeps the value', async () => {
    const { onChange, onEntryErrorChange } = renderPicker();

    const date = await typeDate('2/1/2027');

    expect(date).toHaveValue('2/1/2027');
    expect(onChange).not.toHaveBeenCalled();
    expect(onEntryErrorChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ kind: 'unavailable', date: '2027-02-01' }),
    );
  });

  it('withdraws the report once an allowed date is typed', async () => {
    const { onChange, onEntryErrorChange } = renderPicker();

    await typeDate('2/1/2027');
    await typeDate('3/20/2027');

    expect(onEntryErrorChange).toHaveBeenLastCalledWith(null);
    expect(dayjs(onChange.mock.lastCall?.[0]).format('YYYY-MM-DD HH:mm')).toBe(
      '2027-03-20 10:00',
    );
  });
});
