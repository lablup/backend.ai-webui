import '../../__test__/matchMedia.mock.js';
import { Form } from '../form-engine';
import type {
  RuntimeParameterGroup,
  RuntimeVariantPresetDef,
} from '../hooks/useRuntimeParameterSchema';
import RuntimeParameterFormSection from './RuntimeParameterFormSection';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const param = (
  overrides: Partial<RuntimeVariantPresetDef> &
    Pick<RuntimeVariantPresetDef, 'key' | 'displayName' | 'category'>,
): RuntimeVariantPresetDef => ({
  entityId: overrides.key,
  name: overrides.key.replace(/^-+/, '').replace(/-/g, '_'),
  description: null,
  rank: 0,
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

const groups: RuntimeParameterGroup[] = [
  {
    category: 'model_loading',
    params: [
      param({
        key: '--max-model-len',
        displayName: 'Max Model Length',
        category: 'model_loading',
      }),
      param({
        key: '--dtype',
        displayName: 'Data Type',
        category: 'model_loading',
      }),
      param({
        key: '--model',
        displayName: 'Model Path',
        category: 'model_loading',
        required: true,
      }),
    ],
  },
  {
    category: 'resource_memory',
    params: [
      param({
        key: '--gpu-memory-utilization',
        displayName: 'GPU Memory',
        description: 'Fraction of GPU memory the model executor may use',
        category: 'resource_memory',
      }),
    ],
  },
];

vi.mock('../hooks/useRuntimeParameterSchema', () => ({
  useRuntimeParameterSchema: () => groups,
}));

const renderSection = () =>
  render(
    <Form>
      <RuntimeParameterFormSection runtimeVariant="vllm" />
    </Form>,
  );

const searchBox = () =>
  screen.getByRole('searchbox', {
    name: 'modelService.RuntimeParamSearchPlaceholder',
  });

describe('RuntimeParameterFormSection search', () => {
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  const scrollIntoView = vi.fn();
  beforeEach(() => {
    scrollIntoView.mockClear();
    Element.prototype.scrollIntoView = scrollIntoView;
  });
  afterEach(() => {
    Element.prototype.scrollIntoView = originalScrollIntoView;
  });

  it('shows only the active tab before a search', () => {
    renderSection();
    expect(screen.getByLabelText('Max Model Length')).toBeVisible();
    expect(screen.getByLabelText('GPU Memory')).not.toBeVisible();
  });

  it('finds a parameter by its flag, ignoring hyphens and underscores', async () => {
    renderSection();
    await userEvent.type(searchBox(), 'max_model');
    expect(screen.getByLabelText('Max Model Length')).toBeVisible();
    expect(screen.getByLabelText('Data Type')).not.toBeVisible();
  });

  it('searches every category tab by description', async () => {
    renderSection();
    await userEvent.type(searchBox(), 'executor');
    expect(screen.getByLabelText('GPU Memory')).toBeVisible();
    expect(screen.getByLabelText('Max Model Length')).not.toBeVisible();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('keeps a parameter the user changed visible during a search', async () => {
    renderSection();
    await userEvent.type(screen.getByLabelText('Data Type'), 'bfloat16');
    await userEvent.type(searchBox(), 'gpu');
    expect(screen.getByLabelText('Data Type')).toBeVisible();
    expect(screen.getByLabelText('Max Model Length')).not.toBeVisible();
  });

  it('keeps required parameters visible during a search', async () => {
    renderSection();
    await userEvent.type(searchBox(), 'gpu');
    expect(screen.getByLabelText('Model Path')).toBeVisible();
    expect(screen.getByLabelText('Max Model Length')).not.toBeVisible();
  });

  it('shows the no-match message even when touched rows stay visible', async () => {
    renderSection();
    await userEvent.type(screen.getByLabelText('Data Type'), 'bfloat16');
    await userEvent.type(searchBox(), 'no-such-flag');
    expect(screen.getByLabelText('Data Type')).toBeVisible();
    expect(
      screen.getByText('modelService.RuntimeParamNoMatch'),
    ).toBeInTheDocument();
  });

  it('clears the search on Escape without letting the key through', async () => {
    const onKeyDown = vi.fn();
    render(
      <div onKeyDown={onKeyDown}>
        <Form>
          <RuntimeParameterFormSection runtimeVariant="vllm" />
        </Form>
      </div>,
    );
    await userEvent.type(searchBox(), 'gpu{Escape}');
    expect(searchBox()).toHaveValue('');
    expect(onKeyDown).not.toHaveBeenCalledWith(
      expect.objectContaining({ key: 'Escape' }),
    );
  });

  it('does not reuse a row focused in an earlier search', async () => {
    renderSection();
    await userEvent.type(searchBox(), 'gpu');
    await userEvent.click(screen.getByLabelText('GPU Memory'));
    await userEvent.clear(searchBox());
    await userEvent.click(screen.getAllByText('Model Loading')[0]);
    await userEvent.type(searchBox(), 'dtype');
    await userEvent.clear(searchBox());
    expect(screen.getByLabelText('Max Model Length')).toBeVisible();
    expect(screen.getByLabelText('GPU Memory')).not.toBeVisible();
  });

  it('says so when nothing matches', async () => {
    renderSection();
    await userEvent.type(searchBox(), 'no-such-flag');
    expect(
      screen.getByText('modelService.RuntimeParamNoMatch'),
    ).toBeInTheDocument();
  });

  it('opens the tab of the last focused row when the search is cleared', async () => {
    renderSection();
    await userEvent.type(searchBox(), 'gpu');
    await userEvent.click(screen.getByLabelText('GPU Memory'));
    await userEvent.clear(searchBox());
    expect(screen.getByLabelText('GPU Memory')).toBeVisible();
    expect(screen.getByLabelText('Max Model Length')).not.toBeVisible();
    await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
  });
});
