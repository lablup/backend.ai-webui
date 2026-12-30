# 0050 — Astryx CodeEditor as the only code editor

## Summary

- Every code editor in `react/` and in `packages/backend.ai-graphql-devtools` renders the Astryx `CodeEditor` (`@lablup/ui-common/lab`). `monaco-editor` and `@monaco-editor/react` are no longer dependencies of the workspace.
- Validation runs in code, as a Form rule: when typing pauses and when the user submits. The issues show in an alert above the editor, not as error marks inside it.
- ADR 0030 sections 1 and 6 change: the devtools package depends on `@lablup/ui-common` and no longer loads a Monaco runtime.

## Context

- **Monaco's embedded DOMPurify**: `monaco-editor` ships its own copy of DOMPurify inside `min/vs`. The `dompurify` override in `pnpm-workspace.yaml` does not reach that copy, and `pnpm audit` does not see it, so each DOMPurify advisory needed a Monaco upgrade (#11846).
- **Monaco's serving cost**: the `copymonaco` build step copied `min/vs` into `build/web/resources/monaco`, `monacoStaticPlugin` in `react/vite.config.ts` served it during development, and the content security policy kept `worker-src blob:` for Monaco's workers.
- **Astryx `CodeEditor`**: `CodeEditor` is a controlled `contentEditable` text box that colours tokens with the CSS Custom Highlight API. It comes with `@lablup/ui-common`, which `react/` already depends on, so it adds no package. It has no imperative API: a caller reads and writes the text only through `value` and `onChange`.

## Diagram

```mermaid
flowchart LR
    callSites["editor call sites in react/"] -->|"value, onChange, language"| wrapper["BAICodeEditor"]
    wrapper -->|"value, language, isReadOnly, isWrapped"| editor["ui-common's CodeEditor from @lablup/ui-common/lab"]
    callSites -->|"file name"| languages["detectCodeLanguage in backend.ai-ui helper/codeLanguage.ts"]
    panel["devtools Panel.tsx"] -->|"value, tokenizer"| editor
    callSites -->|"text when typing pauses and on submit"| validator["helper/schemaValidator.ts"]
    validator -->|"SchemaIssue list"| callSites
```

## Decision

### 1. `BAICodeEditor` is the one editor component of `react/`

- **Where the editing lives**: `@lablup/ui-common/lab` serves ui-common's own `CodeEditor` in place of Astryx lab's, with lab's props plus `isWrapped` (lablup/ui-common#208). The undo history, the final newline, the key handling, and the language tokenizers below are its behaviour. `BAICodeEditor` is the adapter BUI keeps over it (`bui-component-home.md` rule 3).
- **Adapter**: `packages/backend.ai-ui/src/components/BAICodeEditor.tsx` extends `CodeEditorProps` except `value`, `onChange`, `isReadOnly`, `hasLineNumbers`, `isWrapped`, and `maxHeight`, and replaces them with the prop names its call sites already used: `editable` (default `false`), `showLineNumbers`, `lineWrapping`, and `height` (default `200`, set as `style.height`). `value` may be left uncontrolled. `lineWrapping` hides the line numbers. It adds `isLocked` (section 3): an editable editor that is read-only for now, marked `aria-busy`, and covered by a translucent film.
- **Required label**: `label` is required because `CodeEditor` uses it as the accessible name of the text box.
- **Undo history**: `CodeEditor` keeps its own undo and redo history and handles Cmd/Ctrl+Z itself. Lab's editor writes Tab, Enter, and bracket auto-close to the DOM directly, and the browser's undo stack does not record those writes. A step stores the text it removed and the text it inserted, not a copy of the document. A `value` the component did not produce starts a new history.
- **Final newline**: a browser gives a newline that ends the text no line of its own. An editable `CodeEditor` therefore shows one more newline than `value` has. That newline is for display only: `onChange` and the undo history never carry it.
- **Key handling**: `CodeEditor` handles four keys before lab's editor does. Enter breaks the line and repeats its indentation, a typed closing bracket or quote moves the caret over the one already there, a key pressed during IME composition is left to the browser, and the first Escape stays in the editor so that Escape then Tab leaves it without closing the modal around it. The caller's `onKeyDownCapture` and `onKeyDown` run first, and a key the caller prevents in `onKeyDownCapture` stops there.
- **Form control**: inside a `Form.Item`, `BAICodeEditor` is the item's control and takes `value` and `onChange` from the item. It does not show the item's status: the issues are in the alert of section 3. It moves the item's `aria-describedby` and `aria-invalid` from `CodeEditor`'s root onto the text box, next to `CodeEditor`'s own hint id.
- **Layout**: `CodeEditor`'s text box fills the height the caller gives the editor, `isWrapped` wraps long lines, and the line number lab gives a line the browser does not draw is hidden. `BAICodeEditor`'s stylesheet holds only the film of `isLocked`.

### 2. A language is a name

- **Built-in languages**: `CodeEditor` resolves names such as `json`, `yaml`, `markdown`, `sh`, and `python` itself.
- **Language values**: `CodeEditor` resolves a tokenizer by name, when the caller passes none, for the languages Astryx ships only as values under `@lablup/ui-common/CodeBlock/languages` (TOML, GraphQL, Dockerfile, Java, Lua, Ruby, PowerShell, Objective-C, and Thrift).
- **File names**: `detectCodeLanguage` in `packages/backend.ai-ui/src/helper/codeLanguage.ts`, exported by `backend.ai-ui`, maps a file name to a language name and a MIME type. `VFolderTextFileEditorModal` uses it.

### 3. Validation is a Form rule: it runs when typing pauses and on submit

- **Validator**: `validateTextAgainstSchema` in `react/src/helper/schemaValidator.ts` parses JSON, YAML, or TOML text with `JSON.parse`, `yaml`, or `smol-toml` and checks it with an `ajv` validator. Each `SchemaIssue` carries the line of the first key of its path. The validator is compiled from the schema file at build time: an import of `<path>.schema.json?validator` goes through `react/vite-plugins/schema-validator.ts`, which emits `ajv` standalone code. No code is generated in the browser, so the check runs under a `script-src` without `'unsafe-eval'` (#11864). `useSchemaCheck` (`react/src/hooks/useSchemaCheck.ts`) loads that chunk, checks the text, and remembers whether the last check ran.
- **Form rule**: in a modal of `react/src`, an editor whose text is validated is the control of a `Form.Item`, and the check is a `validator` rule of that item. The Form engine is used as it is, with its default `onChange` trigger: it starts a validation on every change, clears the item's issues when one starts, and shows the result of the latest one only.
- **Typing pause**: `useTypingPauseValidation` (`react/src/hooks/useTypingPauseValidation.ts`) makes the rule wait 400 ms and end without checking when the value changed during the wait. So the issues go away on the next key and come back once typing stops. The Form engine is not changed for this: the wait is inside the rule.
- **Submit**: a submit calls the hook's `validateNow`, which is `validateFields()` whose rules do not wait. While a submit is checked, the hook's `isChecking` is true: the modal makes the editor read-only (`BAICodeEditor`'s `isLocked`, which lays a translucent film over it and marks it busy) and disables its import, so every run that starts meanwhile is the submit's. A submit whose text code changes while it is checked does not go on.
- **Text set in code**: a modal that replaces the text (an imported file, a converted document) calls the hook's `setValue`. It is `setFieldsValue`, which clears the item's issues and drops the result of a run that is still waiting, and the next issues of the new text are announced again.
- **Validator load failure**: a validator chunk that cannot be loaded shows no issue and does not block the submit. The rule logs a warning and passes, and a submit that goes on says in a toast that the text was not checked against its schema (`general.SchemaValidationSkipped`). A load that has not finished after 10 seconds counts as failed, so a submit waiting on it goes on and its editor is unlocked.
- **Presentation**: the Form only validates; it does not lay the issues out. The editor's `Form.Item` is `noStyle`, so it adds no help text under the editor and no status border. A blocking rule rejects with `ValidationIssueAlert` (`react/src/components/ValidationIssueAlert.tsx`), and a `noStyle` item with `shouldUpdate` renders the item's error directly above the editor, so the alert comes and goes with the issues. A `warningOnly` rule rejects with `ValidationIssueList` from the same file, which the modal shows in a warning alert in the same place. Each issue is one row, with its line number when known. A list longer than about seven rows scrolls in place. JSON that does not parse shows "This is not valid JSON" as the alert's title and the parser's message as its row. The issues are not repeated in a toast.
- **Screen readers**: the issue alerts are not live regions, so a typing pause does not interrupt. `useTypingPauseValidation` announces "There are validation issues" politely when the field goes from no issues to issues and on every rejected submit, except a `warningOnly` submit, whose confirmation dialog says it. A run whose text changed while it ran announces nothing; after such a submit the next issues are announced. The alert carries the id `<form name>_<field>_help`, which the item names in its `aria-describedby`; `BAICodeEditor` puts that and `aria-invalid` on its textbox, so focusing the editor reads the issues. A `warningOnly` item adds no description of its own, so the modal passes the id itself.
- **Block or confirm**: each modal decides. A rule that blocks is an ordinary rule: `validateNow` rejects and the modal stays open. A rule that lets the user go on is `warningOnly`, and the modal asks with `modal.confirm`, which lists the same issues.
- **Folder files**: `VFolderTextFileEditorModal` gives the editor a `warningOnly` rule for `model-definition.yaml`, `model-definition.yml`, `deployment-config.yaml`, and `service-definition.toml`, and no rule for other files. When the file has issues on save, `modal.confirm` lists them and the file is saved only after the user confirms.
- **Theme JSON**: `ThemeJsonConfigModal` checks that the text parses and matches `resources/theme.schema.json`. An issue blocks OK and export. A v1 document passes the rule, because OK converts it.
- **System Settings JSON**: `SettingsJsonModal` checks the text with `parseSettingsJson`. An issue blocks Apply.
- **GraphQL devtools**: `Panel.tsx` has no form. It validates a query against the checkout's schema when the user runs it. It holds the query back once and sends it on the second run, because the manager's schema can differ from the checkout's.

### 4. The devtools package uses the same editor

- **Dependency**: `packages/backend.ai-graphql-devtools` declares `@lablup/ui-common` and imports `CodeEditor` from `@lablup/ui-common/lab`. It no longer declares `graphql-language-service` or `monaco-editor`.
- **ADR 0030**: this replaces the dependency list in ADR 0030 section 1 and all of section 6.

### 5. Monaco is not added back

- **Removed pieces**: the `copymonaco` script, `monacoStaticPlugin`, and the `monaco*` helpers under `react/src/helper/` are deleted.
- **New editor features**: a feature `CodeEditor` lacks is added to ui-common's `CodeEditor` or upstream, not to `BAICodeEditor`, which maps props. A second editor library needs a new ADR.
- **Two behaviours wait in the adapter**: `isLocked`'s film and the placement of `aria-describedby` and `aria-invalid` on the text box are in `BAICodeEditor` until ui-common's `CodeEditor` has them. ui-common's `main` is on Astryx 0.7.26, which `react/` has not taken, so a ui-common release that carries them cannot be pinned before that upgrade.

## Rejected alternatives

- **Monaco upgrade**: each upgrade brings the DOMPurify copy of that release. It is rejected because the next advisory repeats the work, and Monaco keeps its `min/vs` serving step and worker policy.
- **CodeMirror 6**: CodeMirror has completion, linting markers, and search. It is rejected because it adds packages for features the seven `BAICodeEditor` call sites can do without, while `CodeEditor` adds none.
- **Monaco for the devtools only**: the devtools panel is where completion helps most. It is rejected because the `min/vs` copy and its DOMPurify would stay in the repository for one developer tool.

## Consequences

- **No embedded DOMPurify**: the only DOMPurify in the workspace is the one the `dompurify` override pins.
- **Lost editing features**: schema-based completion, in-editor error marks, find and replace, multiple cursors, and the announcement formatting toolbar are gone. Announcement authors write markdown by hand.
- **Highlighting limit**: with `@astryxdesign/lab` 0.7.17, `CodeEditor` ignores the `tokenizer` prop for text of 2,000 characters or more, so text of that length in a language `CodeEditor` resolves by name (section 2) is not coloured, in `react/` and in the devtools panel.
- **Large text**: `CodeEditor` renders the whole text. In a 1.16 MB JSON document one keystroke took 150 to 220 ms in Chromium (Playwright, measured for #11858).
- **Validation while typing**: a check runs on the main thread once per pause in typing, not per key. In a 100 KB YAML file of 5,000 lines, a key took as long with a rule as without one (median 30 ms and 34 ms), and the issues showed 580 ms after the last key (Chromium, Playwright, measured for #11873).
- **Devtools editing**: the devtools panel imports the same `CodeEditor`, so it has the same undo history and key handling as `BAICodeEditor`.
- **Schemas fixed at build time**: the validators come from the schema files in `resources/` when the bundle is built. Replacing a served `*.schema.json` in a deployment does not change what the editors check.
- **Content security policy**: nothing in the app is known to need `blob:` in `worker-src` any more. The policy in `react/vite.config.ts` and `CSP.md` still carries it; removing it is a separate change that runs the smoke checks of `CSP.md`.

## Sources

- #11858, decided on 2026-12-11. #11858 replaces #11846, the Monaco upgrade tracking issue.
- #11873 (2026-12-14) changed section 3: validation moved from the submit handlers into Form rules that also run when typing pauses.
- #11890 (2026-12-15) changed sections 1 and 2: the editing behaviours and the language tokenizers moved from `BAICodeEditor` into ui-common's `CodeEditor` (lablup/ui-common#208), and `BAICodeEditor` became its adapter in `backend.ai-ui`.
- #11920 (2026-12-16) changed section 3: the editor is read-only while a submit is checked, so text typed then cannot be taken for the submit's.
- #11884 (2026-12-17) changed sections 1, 3, and 5: the issue alerts are not live regions and the hook announces the issues; `isLocked` and the text box's `aria-describedby` and `aria-invalid` are in `BAICodeEditor` until ui-common's `CodeEditor` has them.
- #11864 (2026-12-21) changed section 3: the validators are compiled at build time, so they run under a policy without `'unsafe-eval'`, and a submit says when its text was not checked.
- #11863 (2026-12-23) changed section 3: `deployment-config.yaml` is checked too, and both it and `service-definition.toml` are checked against the fields the manager reads.
- Related: [0009 — ui-common as the single entry point to Astryx](0009-ui-common-as-the-single-entry-point-to-astryx.md), [0030 — Dev-only tools as Vite plugin packages](0030-dev-only-tools-as-vite-plugin-packages.md).
