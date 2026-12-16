# 0050 — Astryx CodeEditor as the only code editor

## Summary

- Every code editor in `react/` and in `packages/backend.ai-graphql-devtools` renders the Astryx `CodeEditor` (`@lablup/ui-common/lab`). `monaco-editor` and `@monaco-editor/react` are no longer dependencies of the workspace.
- Validation runs in code when the user submits, not as error marks inside the editor.
- ADR 0030 sections 1 and 6 change: the devtools package depends on `@lablup/ui-common` and no longer loads a Monaco runtime.

## Context

- **Monaco's embedded DOMPurify**: `monaco-editor` ships its own copy of DOMPurify inside `min/vs`. The `dompurify` override in `pnpm-workspace.yaml` does not reach that copy, and `pnpm audit` does not see it, so each DOMPurify advisory needed a Monaco upgrade (#11846).
- **Monaco's serving cost**: the `copymonaco` build step copied `min/vs` into `build/web/resources/monaco`, `monacoStaticPlugin` in `react/vite.config.ts` served it during development, and the content security policy kept `worker-src blob:` for Monaco's workers.
- **Astryx `CodeEditor`**: `CodeEditor` is a controlled `contentEditable` text box that colours tokens with the CSS Custom Highlight API. It comes with `@lablup/ui-common`, which `react/` already depends on, so it adds no package. It has no imperative API: a caller reads and writes the text only through `value` and `onChange`.

## Diagram

```mermaid
flowchart LR
    callSites["editor call sites in react/"] -->|"value, onChange, language"| wrapper["BAICodeEditor"]
    wrapper -->|"value, tokenizer, isReadOnly"| editor["CodeEditor from @lablup/ui-common/lab"]
    wrapper -->|"language name"| languages["helper/codeLanguage.ts"]
    panel["devtools Panel.tsx"] -->|"value, tokenizer"| editor
    callSites -->|"text on submit"| validator["helper/schemaValidator.ts"]
    validator -->|"SchemaIssue list"| callSites
```

## Decision

### 1. `BAICodeEditor` is the one editor component of `react/`

- **Wrapped component**: `react/src/components/BAICodeEditor.tsx` renders `CodeEditor` and extends `CodeEditorProps`. It takes `CodeEditorProps` except `value`, `onChange`, `isReadOnly`, `hasLineNumbers`, `tokenizer`, `maxHeight`, and `ref`, and replaces them with the prop names its call sites already used: `editable` (default `false`), `showLineNumbers`, `lineWrapping`, and `height` (default `200`). `lineWrapping` hides the line numbers.
- **Required label**: `label` is required because `CodeEditor` uses it as the accessible name of the text box.
- **Undo history**: `BAICodeEditor` keeps its own undo and redo history and handles Cmd/Ctrl+Z itself. `CodeEditor` writes Tab, Enter, and bracket auto-close to the DOM directly, and the browser's undo stack does not record those writes. A step stores the text it removed and the text it inserted, not a copy of the document. A `value` the component did not produce starts a new history.
- **Final newline**: a browser gives a newline that ends the text no line of its own. An editable `BAICodeEditor` therefore shows one more newline than `value` has. That newline is for display only: `onChange` and the undo history never carry it.
- **Key handling**: `BAICodeEditor` handles four keys before `CodeEditor` does. Enter breaks the line and repeats its indentation, a typed closing bracket or quote moves the caret over the one already there, a key pressed during IME composition is left to the browser, and the first Escape stays in the editor so that Escape then Tab leaves it without closing the modal around it.
- **Style overrides**: `BAICodeEditor.css` holds the three overrides props cannot express: the text box fills a fixed height, `lineWrapping` wraps long lines, and the line number `CodeEditor` gives the display-only newline is hidden. The rules are unlayered because compiled StyleX is unlayered.

### 2. A language is a name, resolved in `helper/codeLanguage.ts`

- **Built-in languages**: `CodeEditor` resolves names such as `json`, `yaml`, `markdown`, `sh`, and `python` itself.
- **Language values**: `codeTokenizerFor` returns a tokenizer for TOML, GraphQL, Dockerfile, Java, Lua, Ruby, and PowerShell, which Astryx ships as values under `@lablup/ui-common/CodeBlock/languages`.
- **File names**: `detectCodeLanguage` maps a file name to a language name and a MIME type. `VFolderTextFileEditorModal` uses it.

### 3. Validation runs on submit

- **Validator**: `validateTextAgainstSchema` in `react/src/helper/schemaValidator.ts` parses JSON, YAML, or TOML text with `JSON.parse`, `yaml`, or `smol-toml` and checks it with an `ajv` validator. The validator is compiled from the schema file at build time: a `*.schema.json?validator` import goes through `react/vite-plugins/schema-validator.ts`, which emits `ajv` standalone code, so no code is generated in the browser and the check runs under a `script-src` without `'unsafe-eval'`. Each `SchemaIssue` carries the line of the first key of its path.
- **Validator load failure**: a validator whose chunk cannot be loaded does not block the submit. The caller logs a warning, tells the user that the text was not validated, and goes on.
- **Presentation**: a modal in `react/src` shows the issues with `ValidationIssueAlert` (`react/src/components/ValidationIssueAlert.tsx`), placed directly above the editor and cleared when the text changes. A dialog that lists issues uses `ValidationIssueList` from the same file. Each issue is one row, with its line number when known. A list longer than about seven rows scrolls in place, so it does not push the editor or the dialog's question out of view. The issues are not repeated in a toast.
- **A check the text changed under**: a check that waits (loading the validator) reads the text when it starts. When the text has changed by the time it ends, its result is discarded: no issues are shown and the submit does not go on.
- **Block or confirm**: each modal decides. A modal that blocks shows the alert and stays open; a modal that lets the user go on asks with `modal.confirm`.
- **Folder files**: `VFolderTextFileEditorModal` validates `model-definition.yaml`, `model-definition.yml`, and `service-definition.toml` when the user saves. When the file has issues, `modal.confirm` lists them and the file is saved only after the user confirms.
- **Theme JSON**: `ThemeJsonConfigModal` validates against `/resources/theme.schema.json` on OK and on export. An issue blocks both.
- **System Settings JSON**: `SettingsJsonModal` checks the text with `parseSettingsJson` on Apply. An issue blocks it.
- **GraphQL devtools**: `Panel.tsx` validates a query against the checkout's schema when the user runs it. It holds the query back once and sends it on the second run, because the manager's schema can differ from the checkout's.

### 4. The devtools package uses the same editor

- **Dependency**: `packages/backend.ai-graphql-devtools` declares `@lablup/ui-common` and imports `CodeEditor` from `@lablup/ui-common/lab`. It no longer declares `graphql-language-service` or `monaco-editor`.
- **ADR 0030**: this replaces the dependency list in ADR 0030 section 1 and all of section 6.

### 5. Monaco is not added back

- **Removed pieces**: the `copymonaco` script, `monacoStaticPlugin`, and the `monaco*` helpers under `react/src/helper/` are deleted.
- **New editor features**: a feature `CodeEditor` lacks is added to `CodeEditor` in `lablup/ui-common` or upstream, or built around it as `BAICodeEditor` does for undo. A second editor library needs a new ADR.

## Rejected alternatives

- **Monaco upgrade**: each upgrade brings the DOMPurify copy of that release. It is rejected because the next advisory repeats the work, and Monaco keeps its `min/vs` serving step and worker policy.
- **CodeMirror 6**: CodeMirror has completion, linting markers, and search. It is rejected because it adds packages for features the seven `BAICodeEditor` call sites can do without, while `CodeEditor` adds none.
- **Monaco for the devtools only**: the devtools panel is where completion helps most. It is rejected because the `min/vs` copy and its DOMPurify would stay in the repository for one developer tool.

## Consequences

- **No embedded DOMPurify**: the only DOMPurify in the workspace is the one the `dompurify` override pins.
- **Lost editing features**: schema-based completion, in-editor error marks, find and replace, multiple cursors, and the announcement formatting toolbar are gone. Announcement authors write markdown by hand.
- **Highlighting limit**: with `@astryxdesign/lab` 0.7.17, `CodeEditor` ignores the `tokenizer` prop for text of 2,000 characters or more, so text of that length in a language of `codeTokenizerFor` is not coloured, in `react/` and in the devtools panel.
- **Large text**: `CodeEditor` renders the whole text. In a 1.16 MB JSON document one keystroke took 150 to 220 ms in Chromium (Playwright, measured for #11858).
- **Devtools undo**: the devtools panel uses `CodeEditor` without the history of `BAICodeEditor`, so undo after Tab, Enter, or an auto-closed bracket restores the text only in part.
- **Schemas fixed at build time**: the validators come from the schema files in `resources/` when the bundle is built. Replacing a served `*.schema.json` in a deployment no longer changes what the editors check.
- **Content security policy**: nothing in the app is known to need `blob:` in `worker-src` any more. The policy in `react/vite.config.ts` and `CSP.md` still carries it; removing it is a separate change that runs the smoke checks of `CSP.md`.

## Sources

- #11858, decided on 2026-12-11. #11858 replaces #11846, the Monaco upgrade tracking issue.
- Related: [0009 — ui-common as the single entry point to Astryx](0009-ui-common-as-the-single-entry-point-to-astryx.md), [0030 — Dev-only tools as Vite plugin packages](0030-dev-only-tools-as-vite-plugin-packages.md).
