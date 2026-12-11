import BAISegmentedControl from './BAISegmentedControl';
import BAISegmentedControlItem from './BAISegmentedControlItem';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

describe('BAISegmentedControlItem', () => {
  it('names a segment by its label and describes it with the help text', () => {
    render(
      <BAISegmentedControl
        aria-label="Cluster mode"
        value="single-node"
        onChange={() => {}}
      >
        <BAISegmentedControlItem
          value="single-node"
          label="Single Node"
          help="All containers on one agent."
        />
        <BAISegmentedControlItem value="multi-node" label="Multi Node" />
      </BAISegmentedControl>,
    );

    expect(
      screen.getByRole('radio', { name: 'Single Node' }),
    ).toHaveAccessibleDescription('All containers on one agent.');
    expect(
      screen.getByRole('radio', { name: 'Multi Node' }),
    ).not.toHaveAccessibleDescription();
  });

  it('keeps a description the caller already set', () => {
    render(
      <>
        <span id="note">Needs two agents.</span>
        <BAISegmentedControl
          aria-label="Cluster mode"
          value="multi-node"
          onChange={() => {}}
        >
          <BAISegmentedControlItem
            value="multi-node"
            label="Multi Node"
            help="Containers spread over agents."
            aria-describedby="note"
          />
        </BAISegmentedControl>
      </>,
    );

    expect(
      screen.getByRole('radio', { name: 'Multi Node' }),
    ).toHaveAccessibleDescription(
      'Needs two agents. Containers spread over agents.',
    );
  });
});
