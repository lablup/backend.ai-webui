import { BAIArtifactDescriptionsStoriesQuery } from '../../__generated__/BAIArtifactDescriptionsStoriesQuery.graphql';
import RelayResolver from '../../tests/RelayResolver';
import BAIFlex from '../BAIFlex';
import BAIArtifactDescriptions from './BAIArtifactDescriptions';
import { Meta, StoryObj } from '@storybook/react-vite';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';

/**
 * BAIArtifactDescriptions displays detailed information about an artifact.
 *
 * Key features:
 * - Shows artifact name, type, source, and description
 * - Artifact type displayed with BAIArtifactTypeToken
 * - Source as clickable link
 * - Displays "N/A" for empty descriptions
 *
 * @see BAIArtifactDescriptions.tsx for implementation details
 */
const meta: Meta<typeof BAIArtifactDescriptions> = {
  title: 'Fragments/BAIArtifactDescriptions',
  component: BAIArtifactDescriptions,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
**BAIArtifactDescriptions** displays detailed information about an artifact in a descriptions layout.

## Features
- Displays artifact name, type, source, and description
- Artifact type shown with colored icon tag
- Source displayed as clickable external link
- Shows "N/A" for empty descriptions
- 2-column bordered layout

## Usage
\`\`\`tsx
<BAIArtifactDescriptions artifactFrgmt={artifact} />
\`\`\`

## Props
| Name | Type | Description |
|------|------|-------------|
| \`artifactFrgmt\` | \`BAIArtifactDescriptionsFragment$key\` | Relay fragment reference for artifact |
        `,
      },
    },
  },
  argTypes: {
    artifactFrgmt: {
      control: false,
      description: 'Relay fragment reference for artifact',
    },
  },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof BAIArtifactDescriptions>;

const QueryResolver = () => {
  const { artifact } = useLazyLoadQuery<BAIArtifactDescriptionsStoriesQuery>(
    graphql`
      query BAIArtifactDescriptionsStoriesQuery {
        artifact(id: "00000000-0000-4000-8000-000000000001") {
          ...BAIArtifactDescriptionsFragment
        }
      }
    `,
    {},
  );
  return artifact && <BAIArtifactDescriptions artifactFrgmt={artifact} />;
};

/**
 * Default story showing artifact with complete information.
 */
export const Default: Story = {
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story:
          'Displays an artifact with complete information including name, type, source, and description.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Artifact: () => ({
          name: 'ResNet-50 Image Classification Model',
          type: 'MODEL',
          description:
            'Deep residual learning model for image classification with 50 layers. Pre-trained on ImageNet dataset.',
          sourceRegistryType: null,
          registry: {
            type: 'huggingface',
            url: 'https://huggingface.co',
          },
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};

/**
 * Story showing artifact without description.
 */
export const WithoutDescription: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays "N/A" when artifact has no description.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Artifact: () => ({
          name: 'TensorFlow Runtime Package',
          type: 'PACKAGE',
          description: null,
          sourceRegistryType: 'huggingface',
          registry: {
            type: 'reservoir',
            url: 'https://reservoir.example.com',
          },
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};

/**
 * Story showing artifact with long description.
 */
export const LongDescription: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact with a lengthy description text.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Artifact: () => ({
          name: 'CUDA Container Image',
          type: 'IMAGE',
          description:
            'NVIDIA CUDA is a parallel computing platform and programming model developed by NVIDIA for general computing on graphical processing units (GPUs). With CUDA, developers can dramatically speed up computing applications by harnessing the power of GPUs. This container image includes the complete CUDA toolkit, cuDNN libraries, and NCCL for multi-GPU communication. It is optimized for deep learning frameworks and high-performance computing applications.',
          sourceRegistryType: 'huggingface',
          registry: {
            type: 'reservoir',
            url: 'https://reservoir.example.com',
          },
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};

/**
 * Story showing multiple artifacts with different types.
 */
export const DifferentTypes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Displays artifacts of different types (MODEL, PACKAGE, IMAGE) to show the variety of artifact information displays.',
      },
    },
  },
  render: () => {
    const artifacts = [
      {
        name: 'BERT Base Model',
        type: 'MODEL',
        description:
          'Pre-trained BERT model for natural language understanding.',
        sourceRegistryType: null,
        registry: {
          type: 'huggingface',
          url: 'https://huggingface.co',
        },
      },
      {
        name: 'PyTorch Package',
        type: 'PACKAGE',
        description: 'Machine learning framework for Python.',
        sourceRegistryType: 'huggingface',
        registry: {
          type: 'reservoir',
          url: 'https://reservoir.example.com',
        },
      },
      {
        name: 'Ubuntu 22.04 Base Image',
        type: 'IMAGE',
        description: 'Official Ubuntu 22.04 LTS container image.',
        sourceRegistryType: null,
        registry: {
          type: 'huggingface',
          url: 'https://huggingface.co',
        },
      },
    ];

    return (
      <BAIFlex direction="column" gap="lg">
        {artifacts.map((artifactData, index) => (
          <RelayResolver
            key={index}
            mockResolvers={{
              Artifact: () => artifactData,
            }}
          >
            <QueryResolver />
          </RelayResolver>
        ))}
      </BAIFlex>
    );
  },
};
