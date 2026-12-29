# 0045 — User manual read from the hosted docs site

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- WebUI 빌드는 사용자 매뉴얼 복사본을 싣지 않는다. 이 ADR은 매뉴얼의 Markdown을 모든 빌드에 복사하던 ADR 0032를 대신한다.
- WebUI Assistant는 도움말 버튼이 이미 쓰는 base URL(`https://webui.docs.backend.ai/<version>/<lang>/`)의 호스팅 docs site에서 매뉴얼을 읽는다.
- Assistant는 매뉴얼을 두 단계로 읽는다. site의 [search index](#용어)가 질문마다 페이지 세 개를 고르고, Assistant는 그 페이지를 `<slug>.md`로 받아 section을 [BM25](#용어)로 순위 매긴다.
- search index를 받지 못하면 Assistant는 `search_manual`을 주지 않고 매뉴얼 발췌 없이 답한다. 경고는 보여주지 않는다.
- search index에는 매뉴얼 자체의 단어가 들어 있으므로, `search_manual`의 query는 매뉴얼의 언어로 쓴다.

## Context

- **Previous copy**: ADR 0032에서는 모든 빌드가 매뉴얼의 Markdown을 `resources/manual/<lang>/` 아래에 실었고, 네 언어 합쳐 약 2.4 MB였다. Assistant 패널이 열리면 `loadManual`이 한 언어의 27개 페이지를 모두 받고, 브라우저에서 모든 section에 대한 BM25 index를 만들었다.
- **Site search index**: docs toolkit(`packages/backend.ai-docs-toolkit`)은 각 버전과 언어의 페이지 옆에 `search-index.json`을 쓴다. site의 검색창은 `templates/assets/search.js`에서 이 파일로 페이지 순위를 매긴다. builder(`src/search-index-builder.ts`)는 token을 페이지 제목에서 세 번, heading에서 두 번, 본문에서 한 번으로 세고, 페이지 본문은 앞의 1,000자만 index한다.
- **Markdown on the site**: issue #11512는 docs site가 각 페이지의 Markdown 원문을 `<slug>.html` 옆에 `<slug>.md`로 게시하고, `.md`, `.txt`, `.json` 요청에 `Access-Control-Allow-Origin: *`로 답하게 한다. 이 결정에는 둘 다 필요하다.
- **Measurements**: 2026-12-01에 docs site의 `next` 채널에 대해 `en`, `ko`, `ja`, `th` 질문 18개를 각각 자연어 질문과 키워드로 물었다. 기대한 section이 결과 상위 세 개 안에 있으면 적중이다.

| 방식 | 자연어 질문, 18개 중 적중(en / ko / ja / th) | 키워드 query, 18개 중 적중(en / ko / ja / th) | 다운로드(gzip) |
| --- | --- | --- | --- |
| 번들 복사본, 모든 section에 대한 BM25 | 12 / 13 / 14 / 11 | 13 / 11 / 12 / 11 | 한 번에 145–181 KB: 27개 페이지 전부 |
| site index, Markdown 페이지 세 개, BM25 | 11 / 12 / 11 / 8 | 14 / 11 / 12 / 12 | index는 한 번 24–57 KB, 이후 질문마다 중앙값 24–70 KB |
| Pagefind 1.6.0 | 8 / 7 / 8 / 3–5 | 측정하지 않음 | 질문마다 중앙값 80–119 KB |

## 설계도

```mermaid
flowchart LR
  chat["WebUIAssistantChat<br/>mount 시 query"]
  site["docs site<br/>webui.docs.backend.ai/&lt;version&gt;/&lt;lang&gt;/"]
  manual["HostedManual<br/>받은 페이지를 보관"]
  rank["rankManualPages<br/>site의 점수 계산"]
  bm25["createManualIndex, searchManual<br/>section에 대한 BM25"]
  model["model"]
  chat -- "GET search-index.json" --> site
  site -- "search index 또는 실패한 요청" --> chat
  chat -- "파싱한 search index" --> manual
  manual -- "질문" --> rank
  rank -- "페이지 slug 세 개" --> manual
  manual -- "GET slug.md, 페이지마다 한 번" --> site
  manual -- "세 페이지의 section" --> bm25
  bm25 -- "발췌 또는 tool 결과로 쓰는 상위 section" --> model
  model -- "slug.html#anchor로 가는 참고 링크" --> site
```

## Decision

### 1. 매뉴얼 base는 도움말 버튼의 base다

- **Base URL**: `react/src/hooks/useHelpURL.ts`의 `useManualBaseURL`은 `https://webui.docs.backend.ai/<version>/<lang>/`를 돌려준다. `<version>`은 prerelease 빌드에서 `next`, 릴리스에서 `major.minor`이고, `<lang>`은 `DOCS_LANGUAGES` 중 하나이며 없으면 `en`이다.
- **One base for everything**: Assistant는 search index와 페이지를 그 base에서 받고, Assistant가 쓰는 참고 링크도 같은 base 아래의 `<slug>.html#<anchor>`를 가리킨다.
- **Self-hosted copy (#11570)**: System Settings 키 `manualUrl`에 http(s) URL이 있으면 그 URL이 `https://webui.docs.backend.ai` 대신 root가 된다. `isManualUrlFixed`를 켜면 그 URL은 단일 페이지이므로 base는 `null`이고, Assistant는 매뉴얼을 읽지 않고 excerpt 없이 답하며, 프롬프트는 그 URL을 링크할 매뉴얼로 알려 준다.

### 2. site의 search index가 페이지 세 개를 고른다

- **Load**: `WebUIAssistantChat`은 chat이 mount될 때 실행되는 query에서 `loadHostedManual`(`react/src/components/WebUIAssistant/hostedManual.ts`)로 `<base>search-index.json`을 받는다. query key는 `['webui-assistant-manual', <base>]`이고 `staleTime: Infinity`, `retry: false`이므로, UI 언어가 바뀌면 다른 언어의 index를 받는다.
- **Shape check**: `response.json()`은 HTML 오류 페이지처럼 JSON이 아닌 body를 거부한다. 그다음 `parseDocsSearchIndex`가 `documents` 배열과 `index` object를 가진 object를 `DocsSearchIndex`로 받아들이고, 다른 형태면 오류를 던진다.
- **Scoring**: `rankManualPages`는 toolkit `search.js`의 `tokenize`와 `search`를 옮긴 것이다. tokenizer는 두 글자 이상의 라틴 단어를 남기고, CJK와 태국어 연속 구간을 두 글자 bigram으로 자른다. 페이지 점수는 query token들의 `freq` 합이고, 동점이면 site와 같이 `documents`에서 앞선 페이지가 이긴다.
- **Page count**: `MANUAL_PAGES_PER_QUERY`는 3이다.

| 필드 | 타입 | Assistant가 쓰는 방법 |
| --- | --- | --- |
| `documents[].slug` | `string` | `<slug>.md`와 `<slug>.html`의 페이지 이름이다. `[A-Za-z0-9_-]+`가 아닌 slug는 순위에 들지 않는다. |
| `documents[].title` | `string` | 페이지 Markdown에 `navTitle`도 h1도 없을 때의 페이지 제목이다. 문자열이 아닌 title은 slug가 된다. |
| `index[<token>]` | `Array<{ doc: number; freq: number }>` | token이 나오는 페이지다. `doc`은 `documents` 안의 위치다. 다른 형태의 항목은 건너뛴다. |

### 3. 고른 페이지를 Markdown으로 받아 section 단위로 순위를 매긴다

- **`HostedManual` surface**: `baseURL`, `searchIndex`, `hasPage(slug)`, `sectionsOf(slug)`, `search(query, limit)`이며 모두 `hostedManual.ts`에 있다. chat은 base URL마다 instance 하나를 query의 data로 보관한다.
- **Fetch**: `HostedManual.sectionsOf`는 `<base><slug>.md`를 받아 `splitManualMarkdown`(`manualSearch.ts`)으로 h1–h3 section으로 나눈다.
- **Deadline**: search index와 페이지 요청은 body까지 포함해 `MANUAL_FETCH_TIMEOUT_MS`(8초)가 지나면 `AbortController`로 중단된다. `AbortSignal.timeout`은 빌드 target보다 새 API이기 때문이다. 시간이 지난 요청은 실패한 요청과 같이 다룬다.
- **Page cache**: `HostedManual`은 chat의 query가 data를 보관하는 동안 각 페이지의 section을 보관하므로, chat은 한 페이지를 한 번만 받는다. 받지 못한 페이지는 section을 내지 않는다. 실패 후 `MANUAL_PAGE_RETRY_MS`(60초) 동안은 어떤 질문도 그 페이지를 다시 요청하지 않으므로, 망가진 네트워크는 질문마다가 아니라 페이지마다 deadline 한 번만 쓴다. 나중에 받기에 성공하면 그 표시를 지운다.
- **Abort**: `search`와 `sectionsOf`는 질문의 `AbortSignal`을 받는다. prompt-only 경로에서는 chat 요청의 signal이고, tool 경로에서는 tool call의 `abortSignal`이다. abort는 그 질문의 기다림을 끝낼 뿐 페이지 로드를 멈추지 않는다. 로드는 그 페이지가 필요한 모든 질문이 공유하고 deadline까지 진행하므로, abort는 페이지를 실패로 표시하지도, 다른 질문의 기다림을 거부하지도 않는다.
- **Ranking**: `HostedManual.search`는 세 페이지의 section만으로 `createManualIndex`로 BM25 index를 만들고, `searchManual`로 상위 section을 돌려준다.
- **Excerpt count**: 두 경로 모두 `search`에 `WEBUI_ASSISTANT_EXCERPT_COUNT`(5)개 section을 요청한다(`webUIAssistantPrompt.ts`). tool 경로는 ADR 0041이 정한 대로 그중 최대 3개를 각각 1500자로 잘라 돌려준다.
- **Current page**: [prompt-only 경로](0041-webui-assistant-calls-page-webmcp-tools.ko.md)는 도움말 URL이 가리키는 section(`webUIAssistantPrompt.ts`의 `parseManualTarget`)도 더한다. URL의 anchor를 가진 section이고, 없으면 페이지의 첫 section이다. 이미 발췌에 있지 않으면 다섯 번째 발췌를 대신한다. 그 페이지가 세 페이지에 없고 search index에 있으면 `WebUIAssistantChat.tsx`의 `pickExcerpts`가 그 페이지도 받는다.

### 4. search index가 없으면 매뉴얼 검색도 없다

- **Tool path**: `toolSetOf`(`assistantToolChat.ts`)는 선택적인 `ManualSearchTool`(`{ search, lang }`)을 받고, chat이 그것을 넘길 때만 `search_manual`을 준다. chat은 search index를 받은 뒤에만 넘긴다. 넘기지 않을 때 chat은 model에게 `search_manual`을 부르라고 하는 prompt 대신 `WEBUI_ASSISTANT_TOOL_PROFILE.systemPromptWithoutManual`(`webUIAssistantProfile.ts`)을 보낸다. page tool은 그대로 남는다.
- **Prompt-only path**: `buildAssistantSystemPrompt`는 `excerpts: null`을 받고, 매뉴얼을 쓸 수 없다는 줄을 쓴다.
- **Unreadable pages**: search index가 질문에 페이지를 골랐지만 하나도 받지 못하면 `HostedManual.search`는 `[]` 대신 `null`을 돌려준다. tool은 `MANUAL_UNREADABLE`(`{ error: { code: 'manual_unavailable', message } }`)을 돌려주고, tool prompt는 model에게 매뉴얼에 그 주제가 없다고 하지 말고 매뉴얼을 읽지 못했다고 말하게 한다. prompt-only 경로는 `excerpts: null`을 넘기거나, 현재 페이지의 section을 받았다면 그 section 하나와 `isSearchUnreadable`을 넘기며, 이때 prompt는 매뉴얼의 나머지를 읽지 못했다는 줄을 더한다. 페이지를 하나도 고르지 않은 query나, 페이지를 받았지만 맞는 section이 없는 query는 빈 결과로 남는다.
- **No warning**: 인터넷에 닿지 않는 설치에서는 배너가 사라지지 않으므로, chat은 search index가 없어도 배너를 보여주지 않는다.
- **Retry**: 로드가 실패한 뒤에 들어온 질문은 로드를 다시 시작한다. 질문 자체는 그 로드를 기다리지 않는다.

### 5. 검색 query는 매뉴얼의 언어로 쓴다

- **Tool description**: `search_manual`과 그 `query` parameter는 `ko`면 "Korean"처럼 매뉴얼의 언어를 적는다(`assistantToolChat.ts`의 `languageNameOf`).
- **Prefetched search**: chat이 첫 model 호출 전에 하는 `search_manual` 호출(`prefetchFor`, ADR 0041)은 사용자가 쓴 메시지를 쓴 언어 그대로 넘긴다.
- **Reason**: `ko`와 `th` search index에 영어 query를 넣으면 질문 18개 중 5–6개에서만 기대한 section을 찾았다.

### 6. WebUI 빌드는 매뉴얼을 싣지 않는다

- **Removed files and scripts**: `scripts/copy-manual.mjs`, 루트 `manual` script, `copyresource`와 `scripts/dev.mjs`에서의 호출. `.gitignore`의 `resources/manual/` 항목은 남겨 두어, 이전 빌드가 남긴 복사본이 untracked로 보이지 않게 한다.
- **Module boundary**: `manualSection.ts`는 `ManualSection`과 `manualSectionURL`을 담고, 항상 mount되는 Assistant shell은 `webUIAssistantPrompt.ts`를 통해 이 파일을 import한다. `hostedManual.ts`와 `manualSearch.ts`는 lazy `WebUIAssistantChat` chunk만 import한다.

## 대안과 기각 사유

- **Bundled copy with a prebuilt index**: 빌드가 ADR 0032의 복사본을 유지하고 빌드 시점에 만든 section index를 더하면, Assistant는 docs site 없이도 동작한다. 모든 빌드가 여전히 약 2.4 MB의 매뉴얼과 거기서 파생한 두 번째 형식을 싣고, 브라우저가 첫 답변 전에 여전히 한 언어 전체를 받으므로 기각한다.
- **Pagefind**: Pagefind는 index를 브라우저가 필요할 때 받는 조각으로 나누는 정적 사이트 검색 라이브러리다. Pagefind 1.6.0은 query의 모든 단어가 일치해야 하므로 기각한다. 자연어 질문은 `en`, `ko`, `ja`, `th`에서 18개 중 8, 7, 8, 3–5개만 기대한 section을 찾았고, 한국어 질문 18개 중 7개는 결과가 없었으며, 질문마다 중앙값 80–119 KB를 받았다.
- **Serving the whole docs site from the WebUI**: WebUI가 site의 페이지와 search index를 자기 origin에서 제공하면, 인터넷 없이 동작하고 [CORS](#용어)도 필요 없다. site의 이미지만 약 190 MB이므로 기각한다.
- **Fetching HTML pages**: site는 이미 `<slug>.html`을 제공하므로 페이지는 #11512를 기다리지 않아도 된다. 질문마다 페이지 세 개가 HTML로는 중앙값 47–108 KB gzip, Markdown으로는 24–70 KB이고, Assistant가 section을 나누기 전에 레이아웃 마크업을 지워야 하므로 기각한다.

## Consequences

- **First panel open**: Assistant는 페이지 목록과 27개 페이지 대신 24–57 KB gzip의 search index 하나를 받는다.
- **Per question**: 질문은 세 페이지 중 chat이 아직 받지 않은 페이지만 받는다.
- **Hit rate**: 번들 복사본과 비교해 자연어 질문은 18개 중 1–3개 적게, 키워드 query는 같거나 1개 많이 기대한 section을 찾는다.
- **No network path to the docs site**: 인터넷에 닿지 않는 설치나, `connect-src`에 `https://webui.docs.backend.ai`가 없는 Content-Security-Policy 뒤의 설치에서는 매뉴얼 검색이 없다. Assistant는 여전히 답하고 page tool로 동작한다. `CSP.md`의 권장 policy는 `connect-src`에 이 host를 넣고, 그 host가 CSS exfil 경로가 아닌 이유를 적는다.
- **Older docs versions**: #11512 이전에 게시된 docs 버전에서는 search index는 받지만 `<slug>.md` 페이지는 하나도 받지 못하므로, 모든 질문이 Decision 4의 unreadable 결과를 받는다.
- **Ranking depth**: search index는 각 페이지 본문의 앞 1,000자만 담으므로, 긴 페이지의 뒷부분 텍스트는 어떤 페이지를 고를지에 영향을 주지 않는다.
- **Manual updates**: 릴리스 빌드는 site에서 자기 `major.minor` 매뉴얼을 읽으므로, 그 버전에 게시한 매뉴얼 수정은 WebUI 릴리스 없이 설치된 WebUI에 반영된다.
- **Tokenizer copy**: `tokenizeLikeDocsSite`는 toolkit `search.js`의 tokenizer를 복사한 것이다. 한쪽만 바꾸면 페이지 순위가 search index와 어긋난다.

## 출처

- #11513, WebUI 변경. #11512, docs site의 `<slug>.md` 페이지와 CORS header.
- Context 표의 측정값.
- 2026-12-01에 결정했다.
- 관련: ADR 0032는 이 ADR이 대신하며 삭제되었다(git history에 남아 있다). [ADR 0041](0041-webui-assistant-calls-page-webmcp-tools.ko.md)은 `search_manual`과 tool 경로를 정한다. [ADR 0029](0029-user-manual-images-in-git-lfs.ko.md)는 매뉴얼 이미지를 Git LFS에 둔다.

## 용어

| 용어 | 뜻 |
| --- | --- |
| search index | docs toolkit이 버전과 언어마다 쓰는 `search-index.json`이다. 페이지 목록과, token마다 그 token이 나오는 페이지와 횟수를 담는다. |
| BM25 | query의 단어가 텍스트에 얼마나 자주 나오는지로 점수를 매기되, 각 단어가 전체 텍스트에서 얼마나 드문지로 가중하고 텍스트 길이로 보정하는 순위 공식이다. |
| CORS | Cross-Origin Resource Sharing이다. 브라우저는 응답에 읽는 페이지의 origin을 허용하는 `Access-Control-Allow-Origin` header가 있을 때만 다른 origin의 응답을 읽는다. |
