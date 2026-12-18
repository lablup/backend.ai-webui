/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { routes } from './routes';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import {
  IndexRouteObject,
  RouterProvider,
  createBrowserRouter,
} from 'react-router-dom';

interface CustomHandle {
  title?: string;
  labelKey?: string;
}
export interface WebUIRouteObject extends IndexRouteObject {
  handle: CustomHandle;
}

const router = createBrowserRouter(routes);

const App: React.FC = () => {
  'use memo';
  return (
    <NuqsAdapter
      defaultOptions={{
        // nuqs uses 'shallow: true' by default. In this case, since react-router's navigate is not used,
        // setting searchParam via navigate elsewhere may not function correctly.
        // https://github.com/47ng/nuqs/blob/15e373956c6e3532c08364bcf7ece48014d48ed8/packages/e2e/react-router/v7/app/layout.tsx#L33-L50
        shallow: false,
      }}
    >
      <RouterProvider router={router} useTransitions={false} />
    </NuqsAdapter>
  );
};

export default App;
