/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import React from 'react';

// Keeps the log viewer (@melloware/react-logviewer) out of the boot bundle.
const ContainerLogModalLazy = React.lazy(() => import('./ContainerLogModal'));

export default ContainerLogModalLazy;
