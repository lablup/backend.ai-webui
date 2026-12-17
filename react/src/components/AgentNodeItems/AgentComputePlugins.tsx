/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AgentComputePluginsFragment$key } from '../../__generated__/AgentComputePluginsFragment.graphql';
import { Token } from '@lablup/ui-common/Token';
import { BAIDoubleToken } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { graphql, useFragment } from 'react-relay';

interface AgentComputePluginsProps {
  agentFrgmt?: AgentComputePluginsFragment$key | null;
}

const AgentComputePlugins: React.FC<AgentComputePluginsProps> = ({
  agentFrgmt,
}) => {
  'use memo';
  const agent = useFragment(
    graphql`
      fragment AgentComputePluginsFragment on Agent {
        computePlugins {
          pluginName
          value
        }
        resources {
          slotName
        }
      }
    `,
    agentFrgmt,
  );

  const cuda = _.find(agent?.computePlugins, { pluginName: 'cuda' });
  const parsedCuda: { version?: string; cuda_version?: string } | null = cuda
    ? JSON.parse(cuda.value || '{}')
    : null;
  const hasFractionalGPU = _.some(
    agent?.resources,
    (resource) => resource.slotName === 'cuda.shares',
  );

  return (
    <>
      {parsedCuda ? (
        <>
          {parsedCuda.cuda_version ? (
            <BAIDoubleToken
              values={[
                { label: 'CUDA' },
                {
                  label: parsedCuda.cuda_version,
                  color: 'green',
                },
              ]}
            />
          ) : (
            <Token color="green" label="CUDA Disabled" />
          )}
          <BAIDoubleToken
            values={[
              { label: 'CUDA Plugin' },
              {
                label: parsedCuda.version ?? '',
                color: 'blue',
              },
            ]}
          />
          {hasFractionalGPU ? (
            <Token color="blue" label="Fractional GPU™" />
          ) : null}
        </>
      ) : (
        '-'
      )}
    </>
  );
};

export default AgentComputePlugins;
