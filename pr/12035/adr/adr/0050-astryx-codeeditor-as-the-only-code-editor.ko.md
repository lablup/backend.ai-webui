# 0050 — Astryx CodeEditor as the only code editor

## Summary

- `react/`와 `packages/backend.ai-graphql-devtools`의 모든 code editor는 Astryx `CodeEditor`(`@lablup/ui-common/lab`)를 렌더링한다. `monaco-editor`와 `@monaco-editor/react`는 더 이상 workspace의 dependency가 아니다.
- 검증은 Form rule로 코드에서 실행한다. 입력이 멈췄을 때와 사용자가 제출할 때 실행한다. issue는 editor 안의 오류 표시가 아니라 editor 위의 alert로 보여준다.
- ADR 0030의 1절과 6절이 바뀐다. devtools package는 `@lablup/ui-common`에 의존하고 Monaco runtime을 더 이상 load하지 않는다.

## Context

- **Monaco's embedded DOMPurify**: `monaco-editor`는 `min/vs` 안에 DOMPurify 사본을 따로 싣고 있다. `pnpm-workspace.yaml`의 `dompurify` override는 그 사본에 닿지 않고 `pnpm audit`도 그 사본을 보지 못하므로, DOMPurify advisory가 나올 때마다 Monaco를 올려야 했다(#11846).
- **Monaco's serving cost**: `copymonaco` build step이 `min/vs`를 `build/web/resources/monaco`로 복사했고, `react/vite.config.ts`의 `monacoStaticPlugin`이 개발 중에 그것을 serve했으며, content security policy는 Monaco의 worker 때문에 `worker-src blob:`를 유지했다.
- **Astryx `CodeEditor`**: `CodeEditor`는 CSS Custom Highlight API로 token에 색을 입히는 controlled `contentEditable` text box다. `react/`가 이미 의존하는 `@lablup/ui-common`에 들어 있어서 package를 추가하지 않는다. imperative API가 없어서 호출하는 쪽은 `value`와 `onChange`로만 text를 읽고 쓴다.

## 설계도

```mermaid
flowchart LR
    callSites["react/의 editor call site"] -->|"value, onChange, language"| wrapper["BAICodeEditor"]
    wrapper -->|"value, language, isReadOnly, isWrapped"| editor["@lablup/ui-common/lab의 ui-common CodeEditor"]
    callSites -->|"file 이름"| languages["backend.ai-ui helper/codeLanguage.ts의 detectCodeLanguage"]
    panel["devtools Panel.tsx"] -->|"value, tokenizer"| editor
    callSites -->|"입력이 멈췄을 때와 제출 시점의 text"| validator["helper/schemaValidator.ts"]
    validator -->|"SchemaIssue 목록"| callSites
```

## Decision

### 1. `BAICodeEditor`는 `react/`의 유일한 editor component다

- **Where the editing lives**: `@lablup/ui-common/lab`은 Astryx lab의 것 대신 ui-common의 `CodeEditor`를 제공한다. props는 lab의 것에 `isWrapped`를 더한 것이다(lablup/ui-common#208). 아래의 undo history, final newline, key handling, language tokenizer는 이 component의 동작이다. `BAICodeEditor`는 BUI가 그 위에 두는 adapter다(`bui-component-home.md` 3번 rule).
- **Adapter**: `packages/backend.ai-ui/src/components/BAICodeEditor.tsx`는 `CodeEditorProps`에서 `value`, `onChange`, `isReadOnly`, `hasLineNumbers`, `isWrapped`, `maxHeight`를 빼고 확장하며, call site가 이미 쓰던 prop 이름인 `editable`(기본값 `false`), `showLineNumbers`, `lineWrapping`, `height`(기본값 `200`, `style.height`로 넘긴다)로 바꿔 받는다. `value`는 uncontrolled로 둘 수 있다. `lineWrapping`은 line number를 숨긴다. `isLocked`(3절)를 더한다. 편집할 수 있는 editor를 잠시 읽기 전용으로 두고, `aria-busy`로 표시하고, 반투명 film으로 덮는다.
- **Required label**: `CodeEditor`가 `label`을 text box의 accessible name으로 쓰기 때문에 `label`은 필수다.
- **Undo history**: `CodeEditor`는 undo와 redo history를 직접 보관하고 Cmd/Ctrl+Z를 직접 처리한다. lab의 editor는 Tab, Enter, bracket auto-close를 DOM에 직접 쓰는데, browser의 undo stack은 그 쓰기를 기록하지 않는다. history의 한 단계는 문서 사본이 아니라 지워진 text와 들어간 text를 보관한다. component가 만들지 않은 `value`가 들어오면 history를 새로 시작한다.
- **Final newline**: browser는 text를 끝내는 newline에 별도의 line을 주지 않는다. 그래서 편집 가능한 `CodeEditor`는 `value`보다 newline 하나를 더 보여 준다. 이 newline은 표시용이다. `onChange`와 undo history에는 들어가지 않는다.
- **Key handling**: `CodeEditor`는 key 네 가지를 lab의 editor보다 먼저 처리한다. Enter는 line을 나누고 그 line의 들여쓰기를 이어 가며, 닫는 bracket이나 quote를 입력하면 이미 있는 문자 위로 caret을 옮기며, IME 조합 중에 누른 key는 browser에 맡기고, 첫 Escape는 editor 안에 머물러서 Escape 다음 Tab으로 둘러싼 modal을 닫지 않고 editor를 벗어날 수 있다. 호출하는 쪽의 `onKeyDownCapture`와 `onKeyDown`이 먼저 실행되고, 호출하는 쪽이 `onKeyDownCapture`에서 막은 key는 거기서 멈춘다.
- **Form control**: `Form.Item` 안에서 `BAICodeEditor`는 그 item의 control이고, `value`와 `onChange`를 item에서 받는다. item의 상태는 보여주지 않는다. issue는 3절의 alert에 나타난다. item의 `aria-describedby`와 `aria-invalid`는 `CodeEditor`의 root에서 text box로 옮겨, `CodeEditor`의 hint id 옆에 둔다.
- **Layout**: `CodeEditor`의 text box는 호출하는 쪽이 editor에 준 높이를 채우고, `isWrapped`는 긴 줄을 줄바꿈하며, browser가 그리지 않는 line에 lab이 붙이는 line number는 숨긴다. `BAICodeEditor`의 stylesheet에는 `isLocked`의 film만 있다.

### 2. language는 이름이다

- **Built-in languages**: `json`, `yaml`, `markdown`, `sh`, `python` 같은 이름은 `CodeEditor`가 직접 해석한다.
- **Language values**: 호출하는 쪽이 tokenizer를 넘기지 않으면, `CodeEditor`는 Astryx가 `@lablup/ui-common/CodeBlock/languages` 아래의 값으로만 제공하는 language(TOML, GraphQL, Dockerfile, Java, Lua, Ruby, PowerShell, Objective-C, Thrift)의 tokenizer를 이름으로 찾는다.
- **File names**: `packages/backend.ai-ui/src/helper/codeLanguage.ts`에 있고 `backend.ai-ui`가 export하는 `detectCodeLanguage`는 file 이름을 language 이름과 MIME type으로 바꾼다. `VFolderTextFileEditorModal`이 이것을 쓴다.

### 3. 검증은 Form rule이다: 입력이 멈췄을 때와 제출할 때 실행한다

- **Validator**: `react/src/helper/schemaValidator.ts`의 `validateTextAgainstSchema`는 JSON, YAML, TOML text를 `JSON.parse`, `yaml`, `smol-toml`로 parse하고 `ajv` validator로 검사한다. 각 `SchemaIssue`에는 그 path의 첫 key가 있는 line이 붙는다. validator는 build 때 schema file에서 compile된다. `<path>.schema.json?validator` import는 `react/vite-plugins/schema-validator.ts`를 거쳐 `ajv` standalone code가 된다. browser에서 code를 만들지 않으므로 `'unsafe-eval'`이 없는 `script-src`에서도 검사가 돈다(#11864). `useSchemaCheck`(`react/src/hooks/useSchemaCheck.ts`)가 그 chunk를 불러와 text를 검사하고, 마지막 검사가 돌았는지 기억한다.
- **Form rule**: `react/src`의 modal에서 text를 검증하는 editor는 `Form.Item`의 control이고, 검사는 그 item의 `validator` rule이다. Form engine은 기본 `onChange` trigger 그대로 쓴다. engine은 변경마다 검증을 시작하고, 검증이 시작되면 item의 issue를 지우고, 가장 나중 검증의 결과만 보여준다.
- **Typing pause**: `useTypingPauseValidation`(`react/src/hooks/useTypingPauseValidation.ts`)은 rule이 400 ms를 기다리게 하고, 기다리는 동안 값이 바뀌었으면 검사하지 않고 끝내게 한다. 그래서 issue는 다음 key에서 사라지고 입력이 멈춘 뒤에 다시 나타난다. 이를 위해 Form engine을 바꾸지 않는다. 기다림은 rule 안에 있다.
- **Submit**: 제출은 hook의 `validateNow`를 호출한다. `validateNow`는 rule이 기다리지 않는 `validateFields()`다. 제출을 검사하는 동안 hook의 `isChecking`은 true다. modal은 그동안 editor를 읽기 전용으로 두고(`BAICodeEditor`의 `isLocked`. editor 위에 반투명한 막을 씌우고 busy로 표시한다) import를 막는다. 그래서 그동안 시작되는 검증은 모두 그 제출의 것이다. 검사하는 동안 code가 text를 바꾼 제출은 진행하지 않는다.
- **Text set in code**: text를 바꿔 넣는 modal(import한 file, 변환한 문서)은 hook의 `setValue`를 호출한다. `setValue`는 `setFieldsValue`이므로 item의 issue를 지우고 아직 기다리는 검증의 결과를 버리며, 새 text에서 나오는 issue는 다시 알린다.
- **Validator load failure**: validator chunk를 불러오지 못하면 issue를 보여주지 않고 제출도 막지 않는다. rule이 warning을 log하고 통과시키며, 그대로 진행하는 제출은 text가 schema로 검사되지 않았다고 toast로 알린다(`general.SchemaValidationSkipped`). 10초 안에 끝나지 않은 불러오기도 실패로 본다. 그래서 그것을 기다리던 제출은 진행하고, editor의 잠금도 풀린다.
- **Presentation**: Form은 검증만 하고 issue의 배치는 맡지 않는다. editor의 `Form.Item`은 `noStyle`이므로 editor 아래의 help text와 상태 테두리를 붙이지 않는다. 막는 rule은 `ValidationIssueAlert`(`react/src/components/ValidationIssueAlert.tsx`)로 reject하고, `shouldUpdate`가 있는 `noStyle` item이 item의 error를 editor 바로 위에 그대로 렌더링한다. 그래서 alert는 issue에 따라 나타나고 사라진다. `warningOnly` rule은 같은 file의 `ValidationIssueList`로 reject하고, modal은 그것을 같은 자리의 warning alert에 보여준다. issue 하나가 한 row이고, line number를 알면 함께 보여준다. 목록이 약 7 row보다 길면 그 자리에서 scroll한다. parse되지 않는 JSON은 "올바른 JSON이 아닙니다"를 alert의 title로, parser의 message를 그 row로 보여준다. issue를 toast로 반복하지 않는다.
- **Screen readers**: issue alert는 live region이 아니므로 입력이 멈출 때마다 screen reader를 끊지 않는다. `useTypingPauseValidation`은 field에 issue가 없다가 생길 때와 제출이 reject될 때마다 "검증 문제가 있습니다"를 polite로 알린다. 단, `warningOnly` 제출은 확인 dialog가 그 말을 하므로 알리지 않는다. 검사하는 동안 text가 바뀐 검증은 알리지 않고, 그런 제출 뒤에는 다음 issue를 알린다. alert의 id는 `<form name>_<field>_help`이고, item은 이 id를 `aria-describedby`에 넣는다. `BAICodeEditor`는 그 값과 `aria-invalid`를 textbox에 붙이므로 editor에 focus하면 issue를 읽는다. `warningOnly` item은 description을 붙이지 않으므로 modal이 id를 직접 넘긴다.
- **Block or confirm**: modal마다 정한다. 막는 rule은 일반 rule이다. `validateNow`가 reject하고 modal은 열린 채로 남는다. 진행을 허용하는 rule은 `warningOnly`이고, modal은 같은 issue를 보여주는 `modal.confirm`으로 묻는다.
- **Folder files**: `VFolderTextFileEditorModal`은 `model-definition.yaml`, `model-definition.yml`, `deployment-config.yaml`, `service-definition.toml`일 때 editor에 `warningOnly` rule을 주고, 다른 file에는 rule을 주지 않는다. 저장할 때 file에 issue가 있으면 `modal.confirm`이 issue 목록을 보여주고, 사용자가 확인한 뒤에만 저장한다.
- **Theme JSON**: `ThemeJsonConfigModal`은 text가 parse되는지와 `resources/theme.schema.json`에 맞는지 검사한다. issue가 있으면 OK와 export를 막는다. v1 문서는 OK가 변환하므로 rule을 통과한다.
- **System Settings JSON**: `SettingsJsonModal`은 `parseSettingsJson`으로 text를 검사한다. issue가 있으면 Apply를 막는다.
- **GraphQL devtools**: `Panel.tsx`에는 form이 없다. 사용자가 query를 실행할 때 checkout의 schema와 대조한다. manager의 schema가 checkout의 schema와 다를 수 있으므로 query를 한 번 보류하고, 두 번째 실행에서 보낸다.

### 4. devtools package도 같은 editor를 쓴다

- **Dependency**: `packages/backend.ai-graphql-devtools`는 `@lablup/ui-common`을 선언하고 `@lablup/ui-common/lab`에서 `CodeEditor`를 import한다. `graphql-language-service`와 `monaco-editor`는 더 이상 선언하지 않는다.
- **ADR 0030**: 이 결정은 ADR 0030 1절의 dependency 목록과 6절 전체를 대신한다.

### 5. Monaco는 다시 추가하지 않는다

- **Removed pieces**: `copymonaco` script, `monacoStaticPlugin`, `react/src/helper/` 아래의 `monaco*` helper는 삭제된다.
- **New editor features**: `CodeEditor`에 없는 기능은 ui-common의 `CodeEditor`나 upstream에 추가한다. prop을 바꿔 넘기는 `BAICodeEditor`에는 추가하지 않는다. 두 번째 editor library를 들이려면 새 ADR이 필요하다.
- **Two behaviours wait in the adapter**: `isLocked`의 film과, `aria-describedby`와 `aria-invalid`를 text box에 두는 일은 ui-common의 `CodeEditor`가 맡을 때까지 `BAICodeEditor`에 있다. ui-common의 `main`은 `react/`가 아직 받지 않은 Astryx 0.7.26 위에 있어서, 이 둘을 담은 ui-common release는 그 upgrade 전에는 pin할 수 없다.

## 대안과 기각 사유

- **Monaco upgrade**: upgrade할 때마다 그 release의 DOMPurify 사본이 따라온다. 다음 advisory에서 같은 작업이 반복되고 Monaco의 `min/vs` serving step과 worker policy가 남기 때문에 기각한다.
- **CodeMirror 6**: CodeMirror에는 completion, linting marker, search가 있다. `BAICodeEditor` call site 일곱 곳이 없어도 되는 기능을 위해 package를 추가하는 반면 `CodeEditor`는 하나도 추가하지 않기 때문에 기각한다.
- **Monaco for the devtools only**: completion이 가장 도움이 되는 곳은 devtools panel이다. 개발자 도구 하나 때문에 `min/vs` 사본과 그 안의 DOMPurify가 repository에 남기 때문에 기각한다.

## Consequences

- **No embedded DOMPurify**: workspace에 있는 DOMPurify는 `dompurify` override가 고정한 것 하나뿐이다.
- **Lost editing features**: schema 기반 completion, editor 안의 오류 표시, find and replace, multiple cursor, 공지 서식 toolbar가 없어진다. 공지 작성자는 markdown을 직접 쓴다.
- **Highlighting limit**: `@astryxdesign/lab` 0.7.17에서 `CodeEditor`는 2,000자 이상인 text에 대해 `tokenizer` prop을 무시하므로, `CodeEditor`가 이름으로 찾는 language(2절)의 그 길이 text에는 `react/`와 devtools panel 모두에서 색이 입혀지지 않는다.
- **Large text**: `CodeEditor`는 text 전체를 렌더링한다. Chromium에서 1.16 MB JSON 문서에 키 하나를 입력하는 데 150~220 ms가 걸렸다(Playwright, #11858에서 측정).
- **Validation while typing**: 검사는 key마다가 아니라 입력이 멈출 때마다 한 번, main thread에서 실행한다. 5,000줄인 100 KB YAML file에서 key 하나에 걸린 시간은 rule이 있을 때와 없을 때가 같았고(중앙값 30 ms와 34 ms), issue는 마지막 key로부터 580 ms 뒤에 나타났다(Chromium, Playwright, #11873에서 측정).
- **Devtools editing**: devtools panel도 같은 `CodeEditor`를 import하므로, `BAICodeEditor`와 같은 undo history와 key handling을 갖는다.
- **Build 때 고정되는 schema**: validator는 bundle을 build할 때 `resources/`의 schema file로 만든다. 배포에서 제공하는 `*.schema.json`을 바꿔도 editor가 검사하는 내용은 바뀌지 않는다.
- **Content security policy**: app에서 `worker-src`의 `blob:`가 필요하다고 알려진 것이 더 이상 없다. `react/vite.config.ts`와 `CSP.md`의 policy에는 아직 들어 있고, 이를 지우는 일은 `CSP.md`의 smoke check를 거치는 별도의 변경이다.

## 출처

- #11858, 2026-12-11에 결정했다. #11858은 Monaco upgrade 추적 issue인 #11846을 대신한다.
- #11873(2026-12-14)이 3절을 바꿨다. 검증을 제출 handler에서 Form rule로 옮겼고, rule은 입력이 멈췄을 때에도 실행한다.
- #11890(2026-12-15)이 1절과 2절을 바꿨다. 편집 동작과 language tokenizer를 `BAICodeEditor`에서 ui-common의 `CodeEditor`로 옮겼고(lablup/ui-common#208), `BAICodeEditor`는 `backend.ai-ui`의 adapter가 됐다.
- #11920(2026-12-16)이 3절을 바꿨다. 제출을 검사하는 동안 editor는 읽기 전용이므로, 그때 입력한 text를 제출의 것으로 잘못 다루지 않는다.
- #11884(2026-12-17)가 1절, 3절, 5절을 바꿨다. issue alert는 live region이 아니고 hook이 issue를 알린다. `isLocked`와 text box의 `aria-describedby`, `aria-invalid`는 ui-common의 `CodeEditor`가 맡을 때까지 `BAICodeEditor`에 있다.
- #11864(2026-12-21)가 3절을 바꿨다. validator를 build 때 compile하므로 `'unsafe-eval'`이 없는 policy에서도 돌고, 제출은 text가 검사되지 않았을 때 그렇다고 알린다.
- #11863(2026-12-23)이 3절을 바꿨다. `deployment-config.yaml`도 검사하고, 이 file과 `service-definition.toml`을 manager가 읽는 field 기준으로 검사한다.
- 관련: [0009 — ui-common as the single entry point to Astryx](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md), [0030 — Dev-only tools as Vite plugin packages](0030-dev-only-tools-as-vite-plugin-packages.ko.md).
