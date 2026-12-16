# 0050 — Astryx CodeEditor as the only code editor

## Summary

- `react/`와 `packages/backend.ai-graphql-devtools`의 모든 code editor는 Astryx `CodeEditor`(`@lablup/ui-common/lab`)를 렌더링한다. `monaco-editor`와 `@monaco-editor/react`는 더 이상 workspace의 dependency가 아니다.
- 검증은 editor 안의 오류 표시가 아니라 사용자가 제출할 때 코드로 실행한다.
- ADR 0030의 1절과 6절이 바뀐다. devtools package는 `@lablup/ui-common`에 의존하고 Monaco runtime을 더 이상 load하지 않는다.

## Context

- **Monaco's embedded DOMPurify**: `monaco-editor`는 `min/vs` 안에 DOMPurify 사본을 따로 싣고 있다. `pnpm-workspace.yaml`의 `dompurify` override는 그 사본에 닿지 않고 `pnpm audit`도 그 사본을 보지 못하므로, DOMPurify advisory가 나올 때마다 Monaco를 올려야 했다(#11846).
- **Monaco's serving cost**: `copymonaco` build step이 `min/vs`를 `build/web/resources/monaco`로 복사했고, `react/vite.config.ts`의 `monacoStaticPlugin`이 개발 중에 그것을 serve했으며, content security policy는 Monaco의 worker 때문에 `worker-src blob:`를 유지했다.
- **Astryx `CodeEditor`**: `CodeEditor`는 CSS Custom Highlight API로 token에 색을 입히는 controlled `contentEditable` text box다. `react/`가 이미 의존하는 `@lablup/ui-common`에 들어 있어서 package를 추가하지 않는다. imperative API가 없어서 호출하는 쪽은 `value`와 `onChange`로만 text를 읽고 쓴다.

## 설계도

```mermaid
flowchart LR
    callSites["react/의 editor call site"] -->|"value, onChange, language"| wrapper["BAICodeEditor"]
    wrapper -->|"value, tokenizer, isReadOnly"| editor["@lablup/ui-common/lab의 CodeEditor"]
    wrapper -->|"language 이름"| languages["helper/codeLanguage.ts"]
    panel["devtools Panel.tsx"] -->|"value, tokenizer"| editor
    callSites -->|"제출 시점의 text"| validator["helper/schemaValidator.ts"]
    validator -->|"SchemaIssue 목록"| callSites
```

## Decision

### 1. `BAICodeEditor`는 `react/`의 유일한 editor component다

- **Wrapped component**: `react/src/components/BAICodeEditor.tsx`는 `CodeEditor`를 렌더링하고 `CodeEditorProps`를 확장한다. `CodeEditorProps`에서 `value`, `onChange`, `isReadOnly`, `hasLineNumbers`, `tokenizer`, `maxHeight`, `ref`를 빼고, call site가 이미 쓰던 prop 이름인 `editable`(기본값 `false`), `showLineNumbers`, `lineWrapping`, `height`(기본값 `200`)로 바꿔 받는다. `lineWrapping`은 line number를 숨긴다.
- **Required label**: `CodeEditor`가 `label`을 text box의 accessible name으로 쓰기 때문에 `label`은 필수다.
- **Undo history**: `BAICodeEditor`는 undo와 redo history를 직접 보관하고 Cmd/Ctrl+Z를 직접 처리한다. `CodeEditor`는 Tab, Enter, bracket auto-close를 DOM에 직접 쓰는데, browser의 undo stack은 그 쓰기를 기록하지 않는다. history의 한 단계는 문서 사본이 아니라 지워진 text와 들어간 text를 보관한다. component가 만들지 않은 `value`가 들어오면 history를 새로 시작한다.
- **Final newline**: browser는 text를 끝내는 newline에 별도의 line을 주지 않는다. 그래서 편집 가능한 `BAICodeEditor`는 `value`보다 newline 하나를 더 보여 준다. 이 newline은 표시용이다. `onChange`와 undo history에는 들어가지 않는다.
- **Key handling**: `BAICodeEditor`는 key 네 가지를 `CodeEditor`보다 먼저 처리한다. Enter는 line을 나누고 그 line의 들여쓰기를 이어 가며, 닫는 bracket이나 quote를 입력하면 이미 있는 문자 위로 caret을 옮기며, IME 조합 중에 누른 key는 browser에 맡기고, 첫 Escape는 editor 안에 머물러서 Escape 다음 Tab으로 둘러싼 modal을 닫지 않고 editor를 벗어날 수 있다.
- **Style overrides**: `BAICodeEditor.css`는 prop으로 표현할 수 없는 override 세 가지를 담는다. text box가 고정 높이를 채우는 것, `lineWrapping`이 긴 줄을 줄바꿈하는 것, `CodeEditor`가 표시용 newline에 붙이는 line number를 숨기는 것이다. compile된 StyleX가 layer 밖에 있으므로 이 rule들도 layer 밖에 둔다.

### 2. language는 이름이고, `helper/codeLanguage.ts`가 해석한다

- **Built-in languages**: `json`, `yaml`, `markdown`, `sh`, `python` 같은 이름은 `CodeEditor`가 직접 해석한다.
- **Language values**: `codeTokenizerFor`는 TOML, GraphQL, Dockerfile, Java, Lua, Ruby, PowerShell의 tokenizer를 돌려준다. Astryx는 이 language들을 `@lablup/ui-common/CodeBlock/languages` 아래의 값으로 제공한다.
- **File names**: `detectCodeLanguage`는 file 이름을 language 이름과 MIME type으로 바꾼다. `VFolderTextFileEditorModal`이 이것을 쓴다.

### 3. 검증은 제출할 때 실행한다

- **Validator**: `react/src/helper/schemaValidator.ts`의 `validateTextAgainstSchema`는 JSON, YAML, TOML text를 `JSON.parse`, `yaml`, `smol-toml`로 parse하고 `ajv` validator로 검사한다. validator는 build 때 schema file에서 compile된다: `*.schema.json?validator` import는 `react/vite-plugins/schema-validator.ts`를 거쳐 `ajv` standalone code가 되므로, browser에서 code를 만들지 않고 `'unsafe-eval'`이 없는 `script-src`에서도 검사가 돈다. 각 `SchemaIssue`에는 그 path의 첫 key가 있는 line이 붙는다.
- **Validator load failure**: validator chunk를 불러오지 못해도 제출을 막지 않는다. 호출하는 쪽이 warning을 log하고, text가 검증되지 않았다고 사용자에게 알린 뒤 진행한다.
- **Presentation**: `react/src`의 modal은 issue를 `ValidationIssueAlert`(`react/src/components/ValidationIssueAlert.tsx`)로 보여준다. 위치는 editor 바로 위이고, text가 바뀌면 지운다. issue 목록을 보여주는 dialog는 같은 file의 `ValidationIssueList`를 쓴다. issue 하나가 한 row이고, line number를 알면 함께 보여준다. 목록이 약 7 row보다 길면 그 자리에서 scroll하므로, editor나 dialog의 질문을 화면 밖으로 밀어내지 않는다. issue를 toast로 반복하지 않는다.
- **검사 중에 text가 바뀐 경우**: 기다림이 있는 검사(validator 불러오기)는 시작할 때의 text를 읽는다. 끝났을 때 text가 바뀌어 있으면 결과를 버린다. issue를 보여주지 않고, submit도 진행하지 않는다.
- **Block or confirm**: modal마다 정한다. 막는 modal은 alert를 보여주고 열린 채로 남는다. 진행을 허용하는 modal은 `modal.confirm`으로 묻는다.
- **Folder files**: `VFolderTextFileEditorModal`은 사용자가 저장할 때 `model-definition.yaml`, `model-definition.yml`, `service-definition.toml`을 검증한다. issue가 있으면 `modal.confirm`이 issue 목록을 보여주고, 사용자가 확인한 뒤에만 저장한다.
- **Theme JSON**: `ThemeJsonConfigModal`은 OK와 export 시점에 `/resources/theme.schema.json`과 대조한다. issue가 있으면 둘 다 막는다.
- **System Settings JSON**: `SettingsJsonModal`은 Apply 시점에 `parseSettingsJson`으로 text를 검사한다. issue가 있으면 막는다.
- **GraphQL devtools**: `Panel.tsx`는 사용자가 query를 실행할 때 checkout의 schema와 대조한다. manager의 schema가 checkout의 schema와 다를 수 있으므로 query를 한 번 보류하고, 두 번째 실행에서 보낸다.

### 4. devtools package도 같은 editor를 쓴다

- **Dependency**: `packages/backend.ai-graphql-devtools`는 `@lablup/ui-common`을 선언하고 `@lablup/ui-common/lab`에서 `CodeEditor`를 import한다. `graphql-language-service`와 `monaco-editor`는 더 이상 선언하지 않는다.
- **ADR 0030**: 이 결정은 ADR 0030 1절의 dependency 목록과 6절 전체를 대신한다.

### 5. Monaco는 다시 추가하지 않는다

- **Removed pieces**: `copymonaco` script, `monacoStaticPlugin`, `react/src/helper/` 아래의 `monaco*` helper는 삭제된다.
- **New editor features**: `CodeEditor`에 없는 기능은 `lablup/ui-common`이나 upstream의 `CodeEditor`에 추가하거나, `BAICodeEditor`가 undo에 대해 하듯 그 둘레에 만든다. 두 번째 editor library를 들이려면 새 ADR이 필요하다.

## 대안과 기각 사유

- **Monaco upgrade**: upgrade할 때마다 그 release의 DOMPurify 사본이 따라온다. 다음 advisory에서 같은 작업이 반복되고 Monaco의 `min/vs` serving step과 worker policy가 남기 때문에 기각한다.
- **CodeMirror 6**: CodeMirror에는 completion, linting marker, search가 있다. `BAICodeEditor` call site 일곱 곳이 없어도 되는 기능을 위해 package를 추가하는 반면 `CodeEditor`는 하나도 추가하지 않기 때문에 기각한다.
- **Monaco for the devtools only**: completion이 가장 도움이 되는 곳은 devtools panel이다. 개발자 도구 하나 때문에 `min/vs` 사본과 그 안의 DOMPurify가 repository에 남기 때문에 기각한다.

## Consequences

- **No embedded DOMPurify**: workspace에 있는 DOMPurify는 `dompurify` override가 고정한 것 하나뿐이다.
- **Lost editing features**: schema 기반 completion, editor 안의 오류 표시, find and replace, multiple cursor, 공지 서식 toolbar가 없어진다. 공지 작성자는 markdown을 직접 쓴다.
- **Highlighting limit**: `@astryxdesign/lab` 0.7.17에서 `CodeEditor`는 2,000자 이상인 text에 대해 `tokenizer` prop을 무시하므로, `codeTokenizerFor`가 다루는 language의 그 길이 text에는 `react/`와 devtools panel 모두에서 색이 입혀지지 않는다.
- **Large text**: `CodeEditor`는 text 전체를 렌더링한다. Chromium에서 1.16 MB JSON 문서에 키 하나를 입력하는 데 150~220 ms가 걸렸다(Playwright, #11858에서 측정).
- **Devtools undo**: devtools panel은 `BAICodeEditor`의 history 없이 `CodeEditor`를 쓰므로, Tab, Enter, auto-close된 bracket 뒤의 undo는 text를 일부만 되돌린다.
- **Build 때 고정되는 schema**: validator는 bundle을 build할 때 `resources/`의 schema file로 만든다. 배포에서 제공하는 `*.schema.json`을 바꿔도 editor가 검사하는 내용은 바뀌지 않는다.
- **Content security policy**: app에서 `worker-src`의 `blob:`가 필요하다고 알려진 것이 더 이상 없다. `react/vite.config.ts`와 `CSP.md`의 policy에는 아직 들어 있고, 이를 지우는 일은 `CSP.md`의 smoke check를 거치는 별도의 변경이다.

## 출처

- #11858, 2026-12-11에 결정했다. #11858은 Monaco upgrade 추적 issue인 #11846을 대신한다.
- 관련: [0009 — ui-common as the single entry point to Astryx](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md), [0030 — Dev-only tools as Vite plugin packages](0030-dev-only-tools-as-vite-plugin-packages.ko.md).
