# backend-ai-webui-react

Main React application for Backend.AI WebUI, built with React 19 + Astryx + Relay 20 (GraphQL), and bundled with Vite. Astryx is imported through `@lablup/ui-common`.

## Project Structure

```
react/
  src/
    components/       # React UI components
    pages/            # Page-level components
    hooks/            # Custom React hooks
    helper/           # Utility functions
    __generated__/    # Relay compiler output
  vite.config.ts      # Vite configuration
```

## Development

Run these from the repository root.

```console
$ pnpm run dev    # Start dev server (TypeScript watch + Relay watch + React dev server under Portless)
$ pnpm run wsproxy    # Start websocket proxy (required for local dev)
```

## Static Assets

Put static files in `/resources` and reference them directly:

```jsx
// DO
<img src="/manifest/backend.ai-brand-simple.svg" alt="logo" />

// DON'T
import logo from "./logo.svg";
<img src={logo} alt="logo" />
```

## Styling

- Global theming comes from `/resources/theme.json`, the v2 appearance document (`{ theme, branding }`, validated by `resources/theme.schema.json`): brand color seeds per family, font, logos. Edit it on the admin Branding page (JSON Config modal) and export the result; components read the resolved tokens through Astryx `useTheme().token()`.
- Use inline styles for component-specific values that tokens already cover.
- For rules inline styles cannot express (pseudo-classes, descendant selectors,
  media queries), add a **co-located `.css` file next to the component and import
  it there**, using `var(--…)` Astryx custom properties for every value.

```jsx
// DO: inline styles for simple, token-backed values
<Button style={{ width: 100 }} />

// DO: a co-located stylesheet for selectors inline styles can't reach
import './MyComponent.css';
```

To import raw CSS strings:

```jsx
import customCss from "./ExampleComponent.css?raw";

const Component = () => {
  return (
    <div>
      <style>{customCss}</style>
    </div>
  );
};
```
