---
applyTo: "packages/backend.ai-ui/**/*.stories.tsx,packages/backend.ai-ui/**/*.stories.ts"
---

# Storybook Story Guidelines for Backend.AI UI

Project-specific deltas only. General CSF 3 practice (the meta template, `argTypes` control
types, args / render / stateful story patterns) is in the `fw:storybook-patterns` skill and
is not repeated here. The nearest sibling `*.stories.tsx` is the template to copy.

## Where stories live

- A story sits beside its component: `packages/backend.ai-ui/src/components/BAICard.tsx` and
  `BAICard.stories.tsx`.
- Storybook is configured in `packages/backend.ai-ui/.storybook` (`@storybook/react-vite`).
  Import `Meta` / `StoryObj` from `@storybook/react-vite`.
- Run it with `pnpm run storybook` in `packages/backend.ai-ui` (build: `pnpm run build-storybook`).

## Meta

Every story file's meta has:

- `title` (table below), `component`, and `tags: ['autodocs']`.
- `parameters.layout`: `'padded'` by default, `'centered'` for a small isolated component
  (button, badge), `'fullscreen'` for a full-page layout or a table.
- `parameters.docs.description.component`: markdown with a one-line summary, a `## Features`
  list, a `## Usage` example and a `## Props` table of the major props.
- `argTypes` for every major prop, each with `control`, `description` and `table`
  (`type.summary`, `defaultValue.summary`). A complex type (`ReactNode`, a function, `ref`)
  gets `control: false`; a callback prop gets `action`.
- A short JSDoc comment above `const meta`: one or two sentences, three to five key features,
  an `@see` when there is a related component. It does not repeat the full description.

| Type              | `title` pattern                | Example                                    |
| ----------------- | ------------------------------ | ------------------------------------------ |
| General component | `Components/[Name]`            | `Components/BAICard`                       |
| Subcategory       | `Components/[Category]/[Name]` | `Components/Input/DynamicUnitInputNumber`  |
| Sub-component     | `Components/[Parent]/[Name]`   | `Components/BAITable/BAITableSettingModal` |
| Layout            | `Layout/[Name]`                | `Layout/BAIFlex`                           |
| Relay fragment    | `Fragments/[Name]`             | `Fragments/BAISessionTypeToken`            |
| Experimental      | `Lab/[Name]`                   | `Lab/BAISessionCrowdScene`                 |

`Lab/` holds experimental components: UI ideas shown in Storybook before anyone decides they
belong in the app. Nothing under `react/` imports them, and they may change or be removed
without notice. Moving one into the app is its own issue, and its story then leaves `Lab/`
for its real category.

## Stories

- Order: `Default` (basic usage, minimal props), then variants, then states (loading, empty,
  error), then real-world examples. State stories and a real-world example are expected, not
  only the happy path.
- Export names are PascalCase and say the feature. Each story sets `name` and
  `parameters.docs.description.story`.

  | Export              | `name`             |
  | ------------------- | ------------------ |
  | `Default`           | `'Basic'`          |
  | `WithExtra`         | `'ExtraContent'`   |
  | `Loading`           | `'LoadingState'`   |
  | `Empty`             | `'EmptyState'`     |
  | `Error`             | `'ErrorState'`     |
  | `StatusVariants`    | `'AllStatuses'`    |
  | `RealWorldExamples` | `'RealWorldUsage'` |

- Sample data is defined once at the top of the file and named `sample*`: `sampleContent`,
  `sampleColumns`, `sampleData`, `sampleOptions`, `sampleFormValues`. Make it realistic; a
  magic value gets a word of explanation.
- No `console.log`: use Storybook actions.

## Relay fragment components

A component that reads a fragment is rendered through a small query component inside
`RelayResolver` (`packages/backend.ai-ui/src/tests/RelayResolver.tsx`), whose `mockResolvers`
supply the data per story:

```tsx
const QueryResolver = () => {
  const { compute_session_node } =
    useLazyLoadQuery<BAISessionTypeTokenStoriesQuery>(
      graphql`
        query BAISessionTypeTokenStoriesQuery {
          compute_session_node(id: "test-id") {
            ...BAISessionTypeTokenFragment
          }
        }
      `,
      {},
    );
  return (
    compute_session_node && (
      <BAISessionTypeToken sessionFrgmt={compute_session_node} />
    )
  );
};

export const Default: Story = {
  name: 'Basic',
  render: () => (
    <RelayResolver
      mockResolvers={{ ComputeSessionNode: () => ({ type: 'INTERACTIVE' }) }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};
```

## Form components

The form engine is `@lablup/ui-common/Form` (ADR 0009), which BUI re-exports through its
`form-engine` alias (`packages/backend.ai-ui/src/form-engine/index.ts`). Import `Form` from
`'../form-engine'` inside `packages/backend.ai-ui/src` (or from `backend.ai-ui`), never from
`antd`, which is not a dependency. `Form.Item` is `BAIFormItem` and renders `.uic-form-item*`
classes (`.uic-form-item__label`, `.uic-form-item__control-input`,
`.uic-form-item__explain-error`, …): assert on those if a story test inspects the DOM.

```tsx
const renderWithFormItem = ({ value, ...args }: ComponentProps) => (
  <Form initialValues={{ fieldName: value }}>
    <Form.Item name="fieldName" label="Field Label">
      <Component {...args} />
    </Form.Item>
  </Form>
);
```

## Decorators

- **The `.storybook/` config files (`main.ts`, `preview.tsx`, `decorators.tsx`, `astryx.css`)
  already exist and are configured.** Never overwrite them with boilerplate from Storybook
  docs or examples; edit only what a change requires.
- `preview.tsx` wires one global decorator, `withGlobalProvider` from `./decorators.tsx`. It
  mounts Astryx's `Theme` provider (the "Theme" toolbar picks the preset), then
  `BAIConfigProvider` (with the locale module for the toolbar locale), the form engine's
  `FormConfigProvider`, and the app-shim `BAIApp` (`message` / `modal`), in that order. There
  is no antd `ConfigProvider`.
- A story that needs its own client or locale adds a story-level decorator that wraps
  `<Story />` in `BAIConfigProvider` (`locale`, `clientPromise`), reading the toolbar locale
  from `context.globals.locale`.

## Describing the antd-shaped props

antd is not a dependency. A wrapper such as `BAIText` keeps an antd-shaped prop surface
(`type`, `strong`, `ellipsis`, `copyable`, …) so existing call sites needed no edit, and
renders an Astryx primitive. When a description touches that vocabulary, describe it as a
shape that was kept and point at `.claude/rules/component-props-extension.md`, never as a
library the component is built on.
