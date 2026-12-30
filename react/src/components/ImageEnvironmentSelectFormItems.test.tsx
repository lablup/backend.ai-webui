/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import { Form, type FormInstance } from '../form-engine';
import ImageEnvironmentSelectFormItems, {
  type ImageEnvironmentFormInput,
} from './ImageEnvironmentSelectFormItems';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return {
    useTranslation: () => ({ t, i18n: { language: 'en' }, ready: true }),
    // BUI's locale module runs `i18n.use(initReactI18next).init()` on import.
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useBackendAIImageMetaData: () => [
    { imageInfo: {}, tagAlias: {}, tagReplace: {} },
    { getImageMeta: () => ({ key: '' }), tagAlias: (tag: string) => tag },
  ],
}));
vi.mock('../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));
vi.mock('../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));
vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({
    showNonInstalledImages: false,
    allow_manual_image_name_for_session: false,
  }),
}));

// `copy-to-clipboard` hands the text to `prompt` where `execCommand` is missing, as in jsdom.
const prompt = vi.fn();

const imageOf = (tag: string) => ({
  id: tag,
  humanized_name: 'python',
  tag,
  registry: 'cr.example.com',
  architecture: 'x86_64',
  digest: tag,
  installed: true,
  resource_limits: [],
  labels: [],
  namespace: 'stable/python',
  base_image_name: 'python',
  tags: [],
  version: tag,
  supported_accelerators: ['*'],
});
const images = [imageOf('3.11'), imageOf('3.12')];
const fullNameOf = (tag: string) =>
  `cr.example.com/stable/python:${tag}@x86_64`;

describe('ImageEnvironmentSelectFormItems', () => {
  beforeEach(() => {
    vi.stubGlobal('prompt', prompt);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('copies the full name of the image selected now, not of an earlier one', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(() => ({ data: { images } }));
    const formRef = createRef<FormInstance<ImageEnvironmentFormInput>>();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <Form ref={formRef}>
            <ImageEnvironmentSelectFormItems />
          </Form>
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    const copiedText = async () => {
      await user.click(screen.getByRole('button', { name: /copy/i }));
      return prompt.mock.lastCall?.[1];
    };

    await waitFor(() =>
      expect(formRef.current?.getFieldValue(['environments', 'version'])).toBe(
        fullNameOf('3.12'),
      ),
    );
    expect(await copiedText()).toBe(fullNameOf('3.12'));

    act(() => {
      formRef.current?.setFieldsValue({
        environments: { version: fullNameOf('3.11'), image: images[0] },
      });
    });
    expect(await copiedText()).toBe(fullNameOf('3.11'));
  });
});
