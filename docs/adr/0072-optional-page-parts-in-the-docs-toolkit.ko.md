# 0072 — Optional page parts in the docs toolkit

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- docs site는 다섯 부분을 더할 수 있다: 전체 폭 welcome page, sidebar의 3단, link 묶음이 있는 footer, release의 PDF를 여는 header menu(ADR 0023), [question panel](#용어). 각각은 ADR 0071의 규칙에 따라 기본값이 꺼짐이다.
- welcome page와 3단은 내용이다. 그 내용을 가진 version과 언어를 따르므로, 내용이 없는 archive된 version은 모습을 유지한다.
- question panel은 얇은 client다. 질문, page 주소, 언어를 배포가 정한 주소 하나로 보내고 답을 보여 준다. model과 그 key, 사용 한도는 그 주소 뒤의 server가 맡는다.
- 설정에는 비밀값을 넣을 수 없다. 비밀값처럼 보이는 설정이 있으면 build가 멈춘다.
- 답은 신뢰하지 않는다. panel은 답을 text node로만 넣고, `http`와 `https` 주소만 link로 만든다.
- 범위 밖: 답하는 server, 그리고 다섯 부분을 모두 무시하는 PDF pipeline.

## Context

- **Home page**: 언어별로 생성되는 home page는 분류와 page 수를 나열하고 본문 page의 layout을 함께 쓴다.
- **Sidebar**: navigation에는 묶음과 page가 있다. 다른 page에 딸린 page도 그 page와 나란히 놓인다.
- **Archives**: `main`의 toolkit은 archive된 version을 모두 `main`의 설정으로 렌더하고(ADR 0023), archive는 자기 `src/`를 가진다.
- **Static output**: build된 site는 정적 host에 놓인 공개 파일이다. build가 쓴 것은 모든 독자가 읽을 수 있다.

## 설계도

```mermaid
sequenceDiagram
  participant R as 독자
  participant P as page의 assistant.js
  participant S as endpoint의 server
  participant M as model과 key

  R->>P: 질문
  P->>S: 질문, page, 언어를 POST
  S->>M: server가 찾은 page와 질문
  M-->>S: 답
  S-->>P: delta, delta, sources, done
  P-->>R: text node와 http(s) link
```

## Decision

### 1. 각 부분은 자기 파일을 가지며 쓸 때만 만든다

- **Assets**: `templates/assets/`의 `welcome.css`, `nav-tree.css`, `nav-tree.js`, `site-footer.css`, `pdf-menu.css`, `pdf-menu.js`, `assistant.css`, `assistant.js`는 그 부분을 쓰는 page가 있을 때만 쓰이고 link된다. 공유 stylesheet와 script는 바뀌지 않으므로 다른 site는 같은 파일로 build된다.
- **Look**: 각 부분은 `--bai-*` token을 쓰고 자기 색을 정의하지 않는다.

### 2. navigation의 page는 한 단계 아래에 page를 가질 수 있다

- **Form**: `src/book.config.yaml`의 page 항목은 `items`를 가질 수 있다. 별도의 설정은 없다.
- **Flat list**: loader는 `NavGroup.items`를 부모가 먼저 오는 평평한 목록으로 유지하고 하위 page에 `parentPath`를 표시한다. 이전/다음, 검색, sitemap, `llms.txt`, PDF는 이 목록을 읽으며 바뀌지 않는다. sidebar와 breadcrumb만 `parentPath`를 읽는다.
- **Sidebar**: 어떤 version의 한 언어가 page를 하나라도 중첩하면, 그 언어의 모든 묶음과 page는 펼쳐져 있고 3단만 접힌다. 지금 page가 속한 가지는 펼쳐져 있다. 부모는 link이고, `aria-expanded`가 있는 별도 button이 page를 떠나지 않고 하위 page를 펼친다.

### 3. 1단을 header에 둘지는 각 version의 navigation이 정한다

- **Rule**: 그 version의 `src/book.config.yaml`에 `section:`으로 쓴 항목은 header의 tab이고, `category:`로 쓴 항목은 sidebar의 묶음이다. 묶음을 section으로 바꾸는 설정은 없으므로, category만 있는 archive된 version은 모습을 유지한다.
- **Empty tabs**: build된 page가 없는 section에는 tab이 없다.
- **Unchanged**: section 이름은 주소에 들어가지 않는다. 평평한 목록이 그대로이므로 page 주소, 이전/다음의 순서, PDF도 그대로다.
- **Home page**: 어느 section에도 속하지 않으며 tab이 없다. logo와 breadcrumb의 첫 항목이 이 page를 열고, section이 있는 sidebar에는 소개 항목이 없다.

### 4. footer는 모든 version에 적용되는 설정이다

- **Setting**: `website.footer.groups`가 link를 언어별 글과 함께 가진다. 이 묶음은 본문 끝의 저작권 줄을 대신하며 그 줄을 포함한다.
- **Links**: link는 `#anchor`를 붙일 수 있는 navigation path이거나 `https://` 주소다. anchor는 Markdown link에 쓰는 것과 같고, `index.md`는 그 언어의 home page다. 다른 형태가 있으면 build가 멈춘다.
- **Missing pages**: 어떤 version이나 언어에 없는 page나 anchor로 가는 link는 뺀다. footer 하나가 모두에 쓰이기 때문이다.

### 5. question panel은 endpoint가 있을 때만 있다

- **Setting**: `website.assistant.endpoint` 또는 환경 변수 `DOCS_ASSISTANT_ENDPOINT`이며, 환경 변수가 우선한다. 빈 환경 변수는 panel을 끈다. endpoint가 없으면 결과에 panel의 흔적이 없다.
- **Address**: `https://`, 같은 server의 path, 또는 같은 컴퓨터의 `http://`다. 사용자 이름, `?` 부분, `#` 부분이 있으면 build가 멈춘다.
- **Secrets**: `src/assistant.ts`는 `endpoint`와 `timeoutSeconds`만 받는다. key처럼 보이는 이름이나 값이 있으면 build가 멈추고(endpoint의 host name은 key처럼 시작할 수 있어 검사하지 않는다), 오류 문구는 그 값을 되풀이하지 않는다.
- **Offline copy**: standalone build에는 panel이 없고 footer에 다른 site로 가는 link가 없다.

### 6. panel과 server는 작은 형식 하나로 주고받는다

- **Request**: JSON을 담은 `POST`이며 cookie와 referrer를 보내지 않는다.

  ```json
  {
    "question": "How do I start a session?",
    "page": {
      "url": "https://docs.example/next/en/login.html",
      "title": "Login"
    },
    "language": "en"
  }
  ```

- **Streamed answer**: `Content-Type: text/event-stream`이다. `done`이 없는 답은 중간에 끊긴 것으로 보여 준다. 40,000자를 넘는 답도 앞의 40,000자만 두고 그렇게 보여 준다.

  | event     | data                                      |
  | --------- | ----------------------------------------- |
  | `delta`   | `{"text": "part of the answer"}`          |
  | `sources` | `{"sources": [{"title": "", "url": ""}]}` |
  | `error`   | `{}`; panel이 자기 문구를 보여 준다       |
  | `done`    | `{}`                                      |

- **Whole answer**: `{"answer": "", "sources": [{"title": "", "url": ""}]}`을 담은 `Content-Type: application/json`이다.
- **Status**: `429`는 질문이 너무 많다는 뜻이고, `2xx`가 아닌 다른 status는 실패다.
- **Text**: panel은 Markdown의 문단, 목록, 굵은 글씨, code, link를 보여 준다. 답에 든 HTML은 글자 그대로 보인다.
- **Duties of the server**: server는 site의 origin이 자신과 다르면 그 origin을 허용하고, 질문의 수와 길이를 제한하고, page 주소를 누구나 꾸밀 수 있는 입력으로 다룬다.

### 7. welcome page는 언어 폴더의 파일이다

- **Setting**: `website.welcomePage: welcome.yaml`은 `src/<lang>/`에 있는 파일의 이름이다. 파일이 없는 언어나 version은 생성된 home page를 얻는다. 한 언어에 이 파일과 최상위 `index.md`가 모두 있으면 build가 멈춘다.
- **Content**: 형식은 `src/welcome-page.ts`가 정의한다: 제목, heading을 붙일 수 있는 할 일, 그리고 `cards`, `goals`, `steps`, `links` 유형의 section이다. 모르는 key, 유형, icon이 있으면 build가 멈춘다.
- **Links**: 형태는 footer의 link와 같다. 그 언어에 없는 page나 anchor는 빼고 `broken-link` diagnostic으로 알린다. 파일이 한 언어에만 속하기 때문이다. 배포는 이를 경고만 하므로 매뉴얼의 link는 CI에서 `scripts/check-help-anchors.mjs`가 검사한다. 오프라인 사본에는 다른 site로 가는 link가 없다: step은 글을 남기고 다른 항목은 뺀다.
- **Layout**: 이 page 옆에는 sidebar가 없다. 좁은 화면의 drawer는 그대로 page를 나열하고, version 선택은 page 위쪽에 있다.

## 대안과 기각 사유

- **한 업체의 widget**: 우리 code가 필요 없다. 그 업체의 script가 모든 page에서 실행되고, 외부와 끊긴 network에서는 동작하지 않아서 기각한다.
- **page에서 model API를 바로 호출**: server가 필요 없다. key가 공개 파일에 들어가므로 기각한다.
- **3단을 켜는 설정**: ADR 0071을 글자 그대로 따른다. archive된 version에는 중첩된 page가 없어서 navigation이 이미 표시 여부를 말해 주므로 기각한다.
- **모든 묶음을 header의 section으로 바꾸는 설정**: 한 줄로 모든 version에 적용된다. tab으로 쓰려고 고른 묶음이 아닌 archive된 version의 모습까지 바꾸므로 기각한다.
- **HTML을 넣은 Markdown 파일로 만든 welcome page**: 새 형식이 필요 없다. 언어마다 markup을 되풀이해야 하고 깨진 link가 보고되지 않아서 기각한다.

## Consequences

- site는 각 부분을 따로 켠다. `src/site-parts.test.ts`가 부분마다 그것을 켠 site를, 그리고 아무것도 켜지 않은 site를 build한다.
- toolkit은 답을 검사할 수 없다. endpoint를 정한 site가 server의 답과 저장하는 내용을 책임진다.
- panel은 마지막 질문과 답 열 개를 tab의 `sessionStorage`에 둔다. tab을 닫으면 사라진다.
- endpoint를 바꾸는 운영자는 site를 다시 build해야 한다.

## 출처

- #12404, 2026-12-25에 결정했다.
- #12438의 welcome page, 2026-12-28에 결정했다.
- [Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html), 나누어 오는 답의 형식이다.

관련: [0071 — Opt-in site settings in the docs toolkit](0071-opt-in-site-settings-in-the-docs-toolkit.ko.md), [0023 — Multi-version docs site from source archive branches](0023-multi-version-docs-site-from-source-archive-branches.ko.md)

## 용어

| 용어             | 뜻                                                                            |
| ---------------- | ----------------------------------------------------------------------------- |
| question panel   | 독자가 질문을 쓰고 답을 읽는, page 오른쪽 끝의 panel이다.                     |
| endpoint         | 질문을 받는 주소이며 배포가 정한다.                                           |
| archived version | 자기 branch에 보관되어 현재 version과 함께 build되는 매뉴얼의 옛 version이다. |
