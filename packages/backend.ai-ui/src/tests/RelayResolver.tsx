import { Suspense, useMemo } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import {
  createMockEnvironment,
  MockPayloadGenerator,
  MockResolvers,
} from 'relay-test-utils';

export interface RelayResolverProps {
  children?: React.ReactNode;
  mockResolvers?: MockResolvers;
}

const RelayResolver = ({
  children,
  mockResolvers = {},
}: RelayResolverProps) => {
  // eslint-disable-next-line bai/no-manual-memoization -- the mock environment holds the store and queued resolvers
  const environment = useMemo(() => {
    const env = createMockEnvironment();

    const queueResolver = () => {
      env.mock.queueOperationResolver((operation) => {
        queueResolver();
        return MockPayloadGenerator.generate(operation, mockResolvers);
      });
    };

    queueResolver();

    return env;
  }, [mockResolvers]);

  return (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback="Loading...">{children}</Suspense>
    </RelayEnvironmentProvider>
  );
};

export default RelayResolver;
