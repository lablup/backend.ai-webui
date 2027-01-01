import { useModelDefinitionPlaceholders } from './useModelDefinitionDefaults';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';

const VFOLDER_ID = '11111111-1111-1111-1111-111111111111';
const GLOBAL_ID = btoa(`VirtualFolderNode:${VFOLDER_ID}`);

const readFile = vi.fn();

vi.mock('./index', () => ({
  useSuspendedBackendaiClient: () => ({ vfolder: { read_file: readFile } }),
}));

const renderPlaceholders = () => {
  const queryClient = new QueryClient();
  return renderHook(() => useModelDefinitionPlaceholders(GLOBAL_ID, true), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
};

describe('useModelDefinitionPlaceholders', () => {
  beforeEach(() => {
    readFile.mockReset();
  });

  it('gives the values of the model definition file of the folder', async () => {
    readFile.mockResolvedValue({
      text: async () =>
        'models:\n  - name: llm\n    service:\n      start_command: serve\n      port: 8123\n',
    });

    const { result } = renderPlaceholders();

    await waitFor(() => expect(result.current.defaults?.port).toBe(8123));
    expect(readFile).toHaveBeenCalledWith('model-definition.yaml', VFOLDER_ID);
  });

  it('gives nothing when the file cannot be read', async () => {
    readFile.mockRejectedValue({ statusCode: 404 });

    const { result } = renderPlaceholders();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(readFile).toHaveBeenCalled();
    expect(result.current.defaults).toBeNull();
  });
});
