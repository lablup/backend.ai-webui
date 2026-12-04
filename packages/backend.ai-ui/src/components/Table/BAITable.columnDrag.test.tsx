/*
 #11671 — reordering columns by dragging a header writes the same
 `columnOverrides[key].order` the settings modal writes. jsdom has no layout,
 so each header cell's rect is stubbed by its position in the row.
*/
import BAITable from './BAITable';
import { reorderColumnOverrides } from './BAITableColumnDragHandle';
import type {
  BAIColumnsType,
  BAITableColumnOverrideRecord,
} from './tableTypes';
import { fireEvent, render, screen } from '@testing-library/react';

interface Row {
  id: string;
  a: string;
  b: string;
  c: string;
}

const ROWS: Array<Row> = [{ id: '1', a: 'a1', b: 'b1', c: 'c1' }];
const CELL_WIDTH = 100;

const COLUMNS: BAIColumnsType<Row> = [
  { key: 'a', title: 'Alpha', dataIndex: 'a', sorter: true },
  { key: 'b', title: 'Beta', dataIndex: 'b' },
  { key: 'c', title: 'Gamma', dataIndex: 'c' },
];

const stubHeaderRects = () => {
  const cells = Array.from(document.querySelectorAll('thead th'));
  cells.forEach((cell, index) => {
    cell.getBoundingClientRect = () =>
      ({
        left: index * CELL_WIDTH,
        right: (index + 1) * CELL_WIDTH,
        width: CELL_WIDTH,
        top: 0,
        bottom: 20,
        height: 20,
        x: index * CELL_WIDTH,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
  });
};

const pointer = (type: string, clientX: number) =>
  window.dispatchEvent(new MouseEvent(type, { clientX, clientY: 5 }));

const dragHeader = (label: string, fromX: number, toX: number) => {
  fireEvent.pointerDown(screen.getByText(label), {
    button: 0,
    isPrimary: true,
    pointerType: 'mouse',
    clientX: fromX,
    clientY: 5,
  });
  pointer('pointermove', toX);
  pointer('pointerup', toX);
};

describe('BAITable header drag reorder', () => {
  it('writes the new order through onColumnOverridesChange', () => {
    const onChange = vi.fn();
    render(
      <BAITable<Row>
        rowKey="id"
        dataSource={ROWS}
        columns={COLUMNS}
        tableSettings={{
          columnOverrides: {},
          onColumnOverridesChange: onChange,
        }}
      />,
    );
    stubHeaderRects();
    // Gamma dropped on the left half of Alpha lands first.
    dragHeader('Gamma', 250, 20);
    expect(onChange).toHaveBeenCalledWith({
      c: { order: 0 },
      a: { order: 1 },
      b: { order: 2 },
    });
  });

  it('ignores a header hidden under another cell at the pointer', () => {
    const onChange = vi.fn();
    render(
      <BAITable<Row>
        rowKey="id"
        dataSource={ROWS}
        columns={COLUMNS}
        tableSettings={{
          columnOverrides: {},
          onColumnOverridesChange: onChange,
        }}
      />,
    );
    stubHeaderRects();
    const covering = document.querySelectorAll('thead th')[2];
    document.elementFromPoint = () => covering;
    try {
      dragHeader('Beta', 150, 20);
    } finally {
      // @ts-expect-error jsdom has no elementFromPoint; restore that.
      delete document.elementFromPoint;
    }
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not sort when a sortable header is dragged', () => {
    const onChangeOrder = vi.fn();
    render(
      <BAITable<Row>
        rowKey="id"
        dataSource={ROWS}
        columns={COLUMNS}
        order={null}
        onChangeOrder={onChangeOrder}
        tableSettings={{
          columnOverrides: {},
          onColumnOverridesChange: vi.fn(),
        }}
      />,
    );
    stubHeaderRects();
    dragHeader('Alpha', 20, 280);
    fireEvent.click(screen.getByText('Alpha'));
    expect(onChangeOrder).not.toHaveBeenCalled();
  });

  it('does not sort when Escape cancels a drag before the release', async () => {
    const onChangeOrder = vi.fn();
    render(
      <BAITable<Row>
        rowKey="id"
        dataSource={ROWS}
        columns={COLUMNS}
        order={null}
        onChangeOrder={onChangeOrder}
        tableSettings={{
          columnOverrides: {},
          onColumnOverridesChange: vi.fn(),
        }}
      />,
    );
    stubHeaderRects();
    fireEvent.pointerDown(screen.getByText('Alpha'), {
      button: 0,
      isPrimary: true,
      pointerType: 'mouse',
      clientX: 20,
      clientY: 5,
    });
    pointer('pointermove', 280);
    fireEvent.keyDown(window, { key: 'Escape' });
    await new Promise((resolve) => setTimeout(resolve));
    pointer('pointerup', 20);
    fireEvent.click(screen.getByText('Alpha'));
    expect(onChangeOrder).not.toHaveBeenCalled();
  });

  it('lets a fixed column that is no longer at the edge be dragged', () => {
    const { container } = render(
      <BAITable<Row>
        rowKey="id"
        dataSource={ROWS}
        columns={[{ ...COLUMNS[0], fixed: 'left' }, COLUMNS[1], COLUMNS[2]]}
        tableSettings={{
          columnOverrides: {
            a: { order: 2 },
            b: { order: 0 },
            c: { order: 1 },
          },
        }}
      />,
    );
    expect(
      container.querySelectorAll('[data-bai-column-drag-key]'),
    ).toHaveLength(3);
  });

  it('leaves pinned columns and tables without settings undraggable', () => {
    const { container, rerender } = render(
      <BAITable<Row>
        rowKey="id"
        dataSource={ROWS}
        columns={[{ ...COLUMNS[0], fixed: 'left' }, COLUMNS[1], COLUMNS[2]]}
        tableSettings={{}}
      />,
    );
    const keys = () =>
      Array.from(container.querySelectorAll('[data-bai-column-drag-key]')).map(
        (node) => node.getAttribute('data-bai-column-drag-key'),
      );
    expect(keys()).toEqual(['b', 'c']);

    rerender(<BAITable<Row> rowKey="id" dataSource={ROWS} columns={COLUMNS} />);
    expect(keys()).toEqual([]);

    rerender(
      <BAITable<Row>
        rowKey="id"
        dataSource={ROWS}
        columns={COLUMNS}
        tableSettings={{ disableColumnReorder: true }}
      />,
    );
    expect(keys()).toEqual([]);
  });
});

describe('reorderColumnOverrides', () => {
  const base = {
    columnKeys: ['a', 'b', 'c', 'd'],
    dragKey: 'a',
  };

  it('keeps hidden and width overrides and follows the saved order', () => {
    const overrides: BAITableColumnOverrideRecord = {
      a: { order: 2, width: 80 },
      b: { order: 0, hidden: true },
      c: { order: 1 },
      d: { order: 3 },
    };
    expect(
      reorderColumnOverrides({
        ...base,
        overrides,
        effectiveOverrides: overrides,
        targetKey: 'd',
        placement: 'after',
      }),
    ).toEqual({
      b: { order: 0, hidden: true },
      c: { order: 1 },
      d: { order: 2 },
      a: { order: 3, width: 80 },
    });
  });

  it('carries a default hidden flag into the entries it writes', () => {
    expect(
      reorderColumnOverrides({
        ...base,
        overrides: {},
        effectiveOverrides: { c: { hidden: true } },
        targetKey: 'd',
        placement: 'after',
      }),
    ).toEqual({
      b: { order: 0 },
      c: { order: 1, hidden: true },
      d: { order: 2 },
      a: { order: 3 },
    });
  });

  it('returns undefined when the drop changes nothing', () => {
    expect(
      reorderColumnOverrides({
        ...base,
        overrides: {},
        effectiveOverrides: {},
        targetKey: 'b',
        placement: 'before',
      }),
    ).toBeUndefined();
  });
});
