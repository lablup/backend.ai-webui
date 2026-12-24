# 0071 — Opt-in site settings in the docs toolkit

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `backend.ai-docs-toolkit`은 WebUI 사용자 매뉴얼을 build하고, 다른 Lablup 제품도 사용한다. 일부 site에만 필요한 동작은 `docs-toolkit.config.yaml`의 설정이며 기본값은 꺼짐이다.
- 이 설정을 하나도 쓰지 않는 site는 이전과 같은 결과를 얻는다. 설정을 추가하는 PR은 WebUI 매뉴얼과 예제 site를 두 toolkit으로 build하고 모든 파일을 비교해 이를 증명한다.
- `website.pageUrls: folder`는 각 page에 source path를 따른 주소 `<lang>/user-guide/fleet/`를 준다. 기본값 `filename`은 `<lang>/fleet.html`을 유지한다.
- `markdown.headingIds: source`는 heading id를 작성자가 쓴 그대로 유지하고, `markdown.fileLinks: true`는 다른 Markdown 파일로 가는 link를 그 page로 가는 link로 바꾼다.
- 주소 계산은 모두 `packages/backend.ai-docs-toolkit/src/page-address.ts`에 있다. website build의 다른 단계는 [slug](#용어)에 `.html`을 붙이거나 `../`를 세지 않는다. build가 부르지 않는 export 함수 `buildIndexPage`는 기본 주소만 안다.
- 범위 밖: PDF pipeline, 그리고 `filename` 주소만 읽는 `diff:web`의 PR preview 표시.

## Context

- **Toolkit**: `packages/backend.ai-docs-toolkit`은 언어별 Markdown 폴더를 정적 site로 바꾼다. `main`의 toolkit은 WebUI 매뉴얼의 archive된 version도 모두 렌더한다(ADR 0023). 그래서 기본값을 바꾸면 오래전에 게시된 page까지 바뀐다.
- **Existing addresses**: page는 `<lang>/<file name>.html`에 쓰인다. source 파일의 폴더는 버려지므로 `api/admin.md`와 `guide/admin.md`가 주소 하나를 함께 차지한다.
- **Existing heading ids**: heading id는 `fleet-pools`처럼 page의 slug로 시작하고, source에 `{#pools}`로 쓴 id는 제목에 글자로 남는다.
- **Need**: 문서를 이 toolkit으로 옮기는 제품에는 `/en/user-guide/fleet/#fallback-configuration` 같은 게시된 주소가 있다. 그 제품의 화면이 이 주소로 link하고, 이미 release된 version은 바꿀 수 없다. 옮긴 뒤에도 주소와 id가 유지되어야 한다.

## 설계도

```mermaid
flowchart LR
  cfg["docs-toolkit.config.yaml<br/>website.pageUrls, markdown.*"]
  nav["src/book.config.yaml<br/>navigation path"]
  addr["page-address.ts<br/>slug, 파일, 주소, 깊이"]
  md["markdown-processor-web.ts<br/>heading id, 본문 link"]
  builder["website-builder.ts<br/>sidebar, breadcrumb, 이전/다음, version"]
  gen["website-generator.ts<br/>파일 쓰기"]
  out["dist/web/lang/<br/>page, .md 파일, sitemap, 검색 index"]

  cfg -- "pageUrls" --> addr
  cfg -- "headingIds, fileLinks" --> md
  nav -- "navigation path" --> addr
  addr -- "page에서 page로 가는 href" --> md
  addr -- "page에서 page로 가는 href" --> builder
  addr -- "출력 파일, sitemap path" --> gen
  md -- "본문 HTML" --> builder
  builder -- "완성된 page" --> gen
  gen -- "파일" --> out
```

## Decision

### 1. 일부 site만 쓰는 동작은 기본값이 꺼짐인 설정이다

- **Where it is set**: 주소와 page 틀에 관한 설정은 `website:` 아래에, Markdown을 읽는 방법에 관한 설정은 `markdown:` 아래에 둔다. 둘 다 `docs-toolkit.config.yaml`에 있고, `src/config.ts`의 `WebsiteConfig`와 `MarkdownConfig`가 선언한다.
- **Unknown values**: 값의 목록이 정해진 설정은 다른 값을 받으면 설정 이름을 담은 오류를 던진다.
- **Archived versions**: toolkit이 archive를 `main`의 설정으로 렌더하므로 설정은 site의 모든 version에 적용된다.
- **Proof**: 설정을 추가하는 PR은 그 설정을 쓰지 않는 site에서 달라지는 파일과 이유를 적는다. 공유 script가 바뀌면 content hash가 바뀌고 모든 page의 script tag가 바뀐다. page에서 받아들이는 차이는 이것 하나다.

### 2. folder 주소는 source path를 따른다

| source path           | `filename` (기본값) | `folder`                        |
| --------------------- | ------------------- | ------------------------------- |
| `user-guide/fleet.md` | `<lang>/fleet.html` | `<lang>/user-guide/fleet/`      |
| `api/index.md`        | build 오류          | `<lang>/api/`                   |
| `index.md`            | build 오류          | 생성된 home page 대신 `<lang>/` |

- **Slug**: `folder` mode에서 slug는 확장자와 마지막 `/index`를 뺀 전체 path이고, 대문자와 점은 그대로 둔다. 이름에 `a-z`, `A-Z`, 숫자, `- _ . ~` 밖의 글자가 있으면 build를 멈춘다. navigation, version switcher, 검색 index에서 page를 가리키는 식별자는 계속 slug 하나다.
- **Relative links**: 모든 link는 page 기준 상대 link로 남으므로 site는 server의 어느 path 아래에서도 동작한다. 한 언어의 두 page를 잇는 link는 `pageHref(fromSlug, toSlug, pageUrls)`로 만든다.
- **Script data**: 언어 폴더 아래의 page는 `<body>`에 `data-lang-root`를 갖고, `search.js`는 그 위치에서 검색 index를 읽는다.
- **Markdown copies**: 게시되는 page source는 두 mode 모두 `<lang>/<slug>.md`다.

### 3. heading id와 파일 link를 쓴 그대로 다룬다

- **Explicit ids**: `headingIds: source`이면 `## Title {#id}`의 heading은 밑줄을 포함해 id `id`를 갖는다. `{#id}`는 제목, sidebar, 목차에 보이지 않는다.
- **Derived ids**: id를 쓰지 않은 heading은 제목만으로 id를 만든다. heading이든 HTML element이든 page에 이미 있는 id와 같으면 `_1`, 그다음은 `_2`가 붙는다. source에 같은 id를 두 번 쓰면 보고만 하고 그대로 둔다. link는 첫 번째를 연다.
- **Other anchors**: `headingIds: source`이면 `<span id="pools">`를 포함해 모든 element의 `id`로 link할 수 있다.
- **Ids of the page frame**: `src/heading-ids.ts`의 `FRAME_IDS`에는 `search-results`처럼 page 틀이 직접 찾는 id가 있다. 제목에서 만든 id는 이 값을 쓰지 않고, source에 이 값을 id로 쓰면 build를 멈춘다. page 틀에 추가한 script가 찾는 id는 이 목록에 넣는다.
- **File links**: `fileLinks: true`이면 `[x](../api/admin.md#keys)`는 그 파일의 page로 가는 link가 된다. 그 언어의 page가 아닌 파일이나 page에 없는 anchor는 `broken-link` diagnostic이고, strict build를 실패시킨다.

## 대안과 기각 사유

- **Folder addresses for every site**: 구조가 하나라 관리하기 쉽다. WebUI 매뉴얼의 모든 version에서 게시된 주소가 전부 바뀌므로 기각했다.
- **Hosting redirects from old addresses**: toolkit을 바꾸지 않아도 된다. redirect 규칙은 `#id` 부분을 볼 수 없고, air-gapped network의 site에는 그런 hosting이 없으므로 기각했다.
- **`<base href>` on each page**: link를 그대로 둘 수 있다. `<base>`는 page 안의 `#id` link도 바꾸어 그 link가 page를 떠나게 하므로 기각했다.
- **A separate toolkit for other products**: 다른 제품의 관례를 기본값으로 삼을 수 있다. 검색, navigation, 접근성 수정을 매번 두 번 해야 하므로 기각했다.

## Consequences

- site는 주소와 anchor를 유지하면서 toolkit으로 옮길 수 있고, 폴더가 다르면 두 page가 같은 파일 이름을 쓸 수 있다.
- WebUI 매뉴얼의 주소는 그대로다. 나중에 `folder`로 옮기려면 게시된 page마다 redirect가 필요하다.
- 설정이 하나 늘 때마다 시험할 조합이 는다. `src/folder-addresses.test.ts`는 site를 build하고 모든 page의 link, script, 이미지를 따라간다.
- folder 주소에는 폴더 요청에 `index.html`을 주는 web server가 필요하다. `folder` mode에서 page를 disk의 파일로 열면 서로를 찾지 못한다.

## 출처

- #12332, 2026-12-24에 결정했다.
- [Python-Markdown `toc` extension](https://python-markdown.github.io/extensions/toc/). 결정 3의 중복 id 규칙이 이 확장을 따른다.

관련: [0023 — Multi-version docs site from source archive branches](0023-multi-version-docs-site-from-source-archive-branches.ko.md)

## 용어

| 용어         | 뜻                                                                                                                |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| slug         | 한 언어 안에서 page를 가리키는 식별자다. `filename` mode에서는 `fleet`, `folder` mode에서는 `user-guide/fleet`다. |
| strict build | `--no-strict` 없이 실행한 `build:web`이다. 깨진 link가 있으면 실패한다.                                           |
