/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import { Form, type FormInstance } from '../../../form-engine';
import type {
  RuntimeParameterGroup,
  RuntimeVariantPresetDef,
} from '../hooks/useRuntimeParameterSchema';
import RuntimeParameterFormSection, {
  type RuntimeCustomParamRow,
} from './RuntimeParameterFormSection';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const effective = vi.hoisted(() => ({ hideExternalLinks: false }));

vi.mock('../../../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => effective,
}));

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

// Astryx's popover layer measures its anchor; jsdom implements neither.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);

const param = (
  overrides: Partial<RuntimeVariantPresetDef> & { key: string },
): RuntimeVariantPresetDef => ({
  entityId: `id:${overrides.key}`,
  name: overrides.key.replace(/^-+/, ''),
  description: null,
  rank: 0,
  category: 'model_loading',
  displayName: null,
  presetTarget: 'ARGS',
  valueType: 'STR',
  defaultValue: null,
  uiType: 'text_input',
  slider: null,
  number: null,
  choices: null,
  text: null,
  required: false,
  ...overrides,
});

const GROUPS: RuntimeParameterGroup[] = [
  {
    category: 'model_loading',
    params: [
      param({
        key: '--max-model-len',
        displayName: 'Max Context Length',
        valueType: 'INT',
        uiType: 'number_input',
        number: { min: 256, max: 131072 },
      }),
      param({
        key: '--dtype',
        displayName: 'DType',
        uiType: 'select',
        choices: {
          items: [
            { value: 'auto', label: 'auto' },
            { value: 'half', label: 'half' },
          ],
        },
      }),
      param({ key: '--model', displayName: 'Model', required: true }),
      param({
        key: 'HF_TOKEN',
        displayName: 'HF Token',
        presetTarget: 'ENV',
      }),
      param({
        key: '--gpu-memory-utilization',
        displayName: 'GPU Memory Utilization',
        valueType: 'FLOAT',
        defaultValue: '0.9',
        uiType: 'slider',
        slider: { min: 0.1, max: 1, step: 0.05 },
      }),
    ],
  },
];

vi.mock('../hooks/useRuntimeParameterSchema', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../hooks/useRuntimeParameterSchema')>();
  return { ...actual, useRuntimeParameterSchema: () => GROUPS };
});

const ADD_LABEL = 'modelService.RuntimeParamAddLabel';

const setup = (
  props: Partial<React.ComponentProps<typeof RuntimeParameterFormSection>> = {},
) => {
  const formRef = React.createRef<FormInstance>();
  const touched = { current: new Set<string>() };
  const customRows = { current: [] as RuntimeCustomParamRow[] };
  render(
    <Form ref={formRef}>
      <RuntimeParameterFormSection
        runtimeVariant="vllm"
        onTouchedKeysChange={(keys) => {
          touched.current = keys;
        }}
        onCustomRowsChange={(rows) => {
          customRows.current = rows;
        }}
        {...props}
      />
    </Form>,
  );
  const values = () => formRef.current!.getFieldsValue(true);
  return { values, touched, customRows, user: userEvent.setup() };
};

describe('RuntimeParameterFormSection', () => {
  afterEach(() => {
    effective.hideExternalLinks = false;
  });

  it('links an argument row to the runtime documentation', () => {
    setup();
    expect(
      screen.getByRole('link', { name: 'modelService.RuntimeParamDocs' }),
    ).toHaveAttribute('href', expect.stringContaining('docs.vllm.ai'));
  });

  it('renders no documentation link when external links are hidden', () => {
    effective.hideExternalLinks = true;
    setup();
    expect(
      screen.queryByRole('link', { name: 'modelService.RuntimeParamDocs' }),
    ).not.toBeInTheDocument();
  });

  it('starts with the required parameters only', () => {
    setup();
    expect(screen.getByRole('textbox', { name: 'Model' })).toBeInTheDocument();
    expect(
      screen.queryByRole('spinbutton', { name: 'Max Context Length' }),
    ).not.toBeInTheDocument();
  });

  it('adds a defined parameter with the typed value', async () => {
    const { values, touched, user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--max-model-len 8192{Enter}',
    );

    await waitFor(() =>
      expect(values().runtimeParams['--max-model-len']).toBe(8192),
    );
    expect(touched.current.has('--max-model-len')).toBe(true);
    expect(
      screen.getByRole('spinbutton', { name: 'Max Context Length' }),
    ).toBeInTheDocument();
  });

  it('keeps a value outside the server options as raw text, with a warning', async () => {
    const { values, user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--dtype 1234{Enter}',
    );

    await waitFor(() => expect(values().runtimeParams['--dtype']).toBe('1234'));
    expect(screen.getByRole('textbox', { name: 'DType' })).toHaveValue('1234');
    expect(
      await screen.findByText('modelService.RuntimeParamWarnNotAnOption'),
    ).toBeInTheDocument();
  });

  it('applies several arguments at once: adds new ones and updates existing ones', async () => {
    const { values, customRows, user } = setup();
    const input = screen.getByRole('combobox', { name: ADD_LABEL });
    await user.type(input, '--max-model-len 8192{Enter}');
    await user.type(
      input,
      '--max-model-len 4096 --dtype half --api-server-count 4{Enter}',
    );

    await waitFor(() =>
      expect(values().runtimeParams['--max-model-len']).toBe(4096),
    );
    expect(values().runtimeParams['--dtype']).toBe('half');
    expect(customRows.current.map((row) => row.name)).toEqual([
      '--api-server-count',
    ]);
    expect(values().runtimeCustomParams[customRows.current[0].id]).toBe('4');
  });

  it('offers the raw-value switch on a select, not on a typing control', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--max-model-len 8192 --dtype half{Enter}',
    );

    await screen.findByRole('spinbutton', { name: 'Max Context Length' });
    expect(
      screen.getAllByRole('button', {
        name: 'modelService.RuntimeParamUseRawValue',
      }),
    ).toHaveLength(1);
  });

  it('keeps a way back to the control for a number typed as text', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--max-model-len abc{Enter}',
    );

    expect(
      await screen.findByRole('textbox', { name: 'Max Context Length' }),
    ).toHaveValue('abc');
    expect(
      screen.getByRole('button', {
        name: 'modelService.RuntimeParamUseControl',
      }),
    ).toBeInTheDocument();
  });

  it('draws a slider parameter as a slider alone, starting at the default', async () => {
    const { values, user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--gpu-memory-utilization{Enter}',
    );

    await waitFor(() =>
      expect(values().runtimeParams['--gpu-memory-utilization']).toBe(0.9),
    );
    expect(
      screen.getByRole('slider', { name: 'GPU Memory Utilization' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('spinbutton', { name: 'GPU Memory Utilization' }),
    ).not.toBeInTheDocument();
  });

  it('previews one typed argument as an update when its row is already there', async () => {
    const { values, customRows, user } = setup();
    const input = screen.getByRole('combobox', { name: ADD_LABEL });
    await user.type(input, '--api-server-count 4{Enter}');
    await waitFor(() => expect(customRows.current).toHaveLength(1));

    await user.type(input, '--api-server-count 5');
    expect(
      await screen.findByText('modelService.RuntimeParamTagUpdate'),
    ).toBeInTheDocument();
    expect(screen.getByText('4 → 5')).toBeInTheDocument();

    await user.type(input, '{Enter}');
    await waitFor(() =>
      expect(values().runtimeCustomParams[customRows.current[0].id]).toBe('5'),
    );
    expect(customRows.current).toHaveLength(1);
  });

  it('reports arguments left in the input when the field is left', async () => {
    const { values, user } = setup();
    const input = screen.getByRole('combobox', { name: ADD_LABEL });
    await user.type(input, '--max-model-len 8192 --dtype half');
    await user.click(screen.getByRole('textbox', { name: 'Model' }));

    expect(
      await screen.findByText('modelService.RuntimeParamPendingInput'),
    ).toBeInTheDocument();
    expect(values().runtimeParams?.['--max-model-len']).toBeUndefined();

    await user.click(
      screen.getByRole('button', { name: 'modelService.RuntimeParamApply' }),
    );
    await waitFor(() =>
      expect(values().runtimeParams['--max-model-len']).toBe(8192),
    );
    expect(
      screen.queryByText('modelService.RuntimeParamPendingInput'),
    ).not.toBeInTheDocument();
  });

  it('leaves search text in the input alone', async () => {
    const { user } = setup();
    await user.type(screen.getByRole('combobox', { name: ADD_LABEL }), 'cache');
    await user.tab();

    expect(
      screen.queryByText('modelService.RuntimeParamPendingInput'),
    ).not.toBeInTheDocument();
  });

  it('adds the option picked with the arrow keys from an empty input', async () => {
    const { touched, user } = setup();
    await user.click(screen.getByRole('combobox', { name: ADD_LABEL }));
    await user.keyboard('{ArrowDown}{Enter}');

    await waitFor(() =>
      expect(touched.current.has('--max-model-len')).toBe(true),
    );
  });

  it('previews a flag named twice in one batch as new, then update', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--max-model-len 1024 --max-model-len 2048',
    );

    expect(
      await screen.findByText('modelService.RuntimeParamTagNew'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('modelService.RuntimeParamTagUpdate'),
    ).toBeInTheDocument();
    expect(screen.getByText('1024 → 2048')).toBeInTheDocument();
  });

  it('shows a quoted value as typed in the resulting arguments', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--model "my model" --dtype half{Enter}',
    );

    expect(
      await screen.findByTestId('runtime-param-result-args'),
    ).toHaveTextContent('--model "my model" --dtype half');
  });

  it('shows environment variables apart from the arguments, one a line', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      'HF_TOKEN=abc --dtype half{Enter}',
    );

    expect(
      await screen.findByTestId('runtime-param-result-args'),
    ).toHaveTextContent('--dtype half');
    expect(
      screen.getByTestId('runtime-param-result-args'),
    ).not.toHaveTextContent('HF_TOKEN');
    expect(screen.getByTestId('runtime-param-result-env')).toHaveTextContent(
      'HF_TOKEN=abc',
    );
  });

  it('shows what the added parameters amount to', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--max-model-len 4096 --dtype half --api-server-count 4{Enter}',
    );

    expect(
      await screen.findByTestId('runtime-param-result-args'),
    ).toHaveTextContent(
      '--max-model-len 4096 --dtype half --api-server-count 4',
    );
  });

  it('keeps a custom value as typed in its row and in the result', async () => {
    const { values, customRows, user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--new-custom "abc 123"{Enter}',
    );

    await waitFor(() => expect(customRows.current).toHaveLength(1));
    expect(values().runtimeCustomParams[customRows.current[0].id]).toBe(
      '"abc 123"',
    );
    expect(screen.getByRole('textbox', { name: '--new-custom' })).toHaveValue(
      '"abc 123"',
    );
    expect(
      await screen.findByTestId('runtime-param-result-args'),
    ).toHaveTextContent('--new-custom "abc 123"');
  });

  it('keeps several values of a custom argument as separate words', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--lora-modules a=b c=d{Enter}',
    );

    expect(
      await screen.findByTestId('runtime-param-result-args'),
    ).toHaveTextContent('--lora-modules a=b c=d');
  });

  it('reports an open quote in a custom row', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      `--new-custom 'abc{Enter}`,
    );

    expect(
      await screen.findByText('modelService.RuntimeParamUnbalancedQuotes'),
    ).toBeInTheDocument();
  });

  it('warns about JSON without quotes in a custom row', async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--other-custom {{"a":1}{Enter}',
    );

    expect(
      await screen.findByText('modelService.RuntimeParamWarnUnquotedJson'),
    ).toBeInTheDocument();
  });

  it('quotes a stored argument value that is itself quoted, so a save keeps it', async () => {
    const { values } = setup({
      initialPresetValues: [{ presetId: 'id:--model', value: '"END"' }],
    });

    await waitFor(() =>
      expect(values().runtimeParams['--model']).toBe(`'"END"'`),
    );
  });

  it('keeps a defined flag with several stored values as a custom row', async () => {
    const { values, customRows } = setup({
      initialCustomArgs: '--dtype half float16',
    });

    await waitFor(() => expect(customRows.current).toHaveLength(1));
    expect(customRows.current[0].name).toBe('--dtype');
    expect(values().runtimeParams['--dtype']).toBeUndefined();
  });

  it('updates a defined flag kept as a custom row instead of adding it twice', async () => {
    const { values, touched, customRows, user } = setup({
      initialCustomArgs: '--dtype half float16',
    });
    await waitFor(() => expect(customRows.current).toHaveLength(1));

    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--dtype bfloat16 --max-model-len 1024{Enter}',
    );

    await waitFor(() =>
      expect(values().runtimeCustomParams[customRows.current[0].id]).toBe(
        'bfloat16',
      ),
    );
    expect(touched.current.has('--dtype')).toBe(false);
    expect(values().runtimeParams['--dtype']).toBeUndefined();
  });

  it('adds a defined flag pasted with several values as a custom argument', async () => {
    const { values, touched, customRows, user } = setup();

    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--dtype half float16{Enter}',
    );

    await waitFor(() => expect(customRows.current).toHaveLength(1));
    expect(customRows.current[0].name).toBe('--dtype');
    expect(values().runtimeCustomParams[customRows.current[0].id]).toBe(
      'half float16',
    );
    expect(touched.current.has('--dtype')).toBe(false);
  });

  it('adds a defined flag pasted with an escaped value as a custom argument', async () => {
    const { values, customRows, user } = setup();

    await user.click(screen.getByRole('combobox', { name: ADD_LABEL }));
    await user.paste(String.raw`--dtype "{\"a\": 1}"`);
    await user.keyboard('{Enter}');

    await waitFor(() => expect(customRows.current).toHaveLength(1));
    expect(values().runtimeCustomParams[customRows.current[0].id]).toBe(
      String.raw`"{\"a\": 1}"`,
    );
  });

  it('replaces the defined row when its flag is pasted with several values', async () => {
    const { values, touched, customRows, user } = setup();
    const input = screen.getByRole('combobox', { name: ADD_LABEL });
    await user.type(input, '--dtype half{Enter}');
    await waitFor(() => expect(touched.current.has('--dtype')).toBe(true));

    await user.type(input, '--dtype half float16{Enter}');

    await waitFor(() => expect(customRows.current).toHaveLength(1));
    expect(touched.current.has('--dtype')).toBe(false);
    expect(values().runtimeParams['--dtype']).toBeUndefined();
  });

  it('keeps a quoted value of a defined flag in its defined row', async () => {
    const { values, touched, customRows, user } = setup();

    await user.click(screen.getByRole('combobox', { name: ADD_LABEL }));
    await user.paste(`--dtype '{"a": 1}'`);
    await user.keyboard('{Enter}');

    await waitFor(() => expect(touched.current.has('--dtype')).toBe(true));
    expect(values().runtimeParams['--dtype']).toBe(`'{"a": 1}'`);
    expect(customRows.current).toHaveLength(0);
  });

  it('keeps several values of a required flag in its row, with a warning', async () => {
    const { values, customRows, user } = setup();

    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--model a b{Enter}',
    );

    await waitFor(() => expect(values().runtimeParams['--model']).toBe('a b'));
    expect(customRows.current).toHaveLength(0);
    expect(
      await screen.findByText('modelService.RuntimeParamWarnSentAsOneValue'),
    ).toBeInTheDocument();
  });

  it('puts a required flag found in the extra-args string into its required row', async () => {
    const { values, customRows } = setup({ initialCustomArgs: '--model a b' });

    await waitFor(() => expect(values().runtimeParams['--model']).toBe('a b'));
    expect(customRows.current).toHaveLength(0);
  });

  it('restores custom arguments from the stored extra-args string', async () => {
    const { values, customRows } = setup({
      initialCustomArgs: '--api-server-count 4 --headless',
    });

    await waitFor(() => expect(customRows.current).toHaveLength(2));
    expect(
      screen.getByRole('textbox', { name: '--api-server-count' }),
    ).toHaveValue('4');
    expect(values().runtimeCustomParams[customRows.current[1].id]).toBe('');
  });

  it('restores a defined flag found in the extra-args string as its defined row', async () => {
    const { values, touched, customRows } = setup({
      initialCustomArgs: '--dtype half --api-server-count 4',
    });

    await waitFor(() => expect(values().runtimeParams['--dtype']).toBe('half'));
    expect(touched.current.has('--dtype')).toBe(true);
    expect(customRows.current.map((row) => row.name)).toEqual([
      '--api-server-count',
    ]);
  });

  it('does not add an undefined name on a runtime without an extra-args variable', async () => {
    const { customRows, user } = setup({ runtimeVariant: 'nim' });
    await user.type(
      screen.getByRole('combobox', { name: ADD_LABEL }),
      '--api-server-count 4{Enter}',
    );

    expect(
      await screen.findByText('modelService.RuntimeParamNotDefined'),
    ).toBeInTheDocument();
    expect(customRows.current).toEqual([]);
    expect(
      screen.queryByRole('textbox', { name: '--api-server-count' }),
    ).not.toBeInTheDocument();
  });
});
