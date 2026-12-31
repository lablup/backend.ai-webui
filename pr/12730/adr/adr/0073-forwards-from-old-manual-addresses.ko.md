# 0073 — Forwards from old manual addresses

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- docs site는 옮겨진 page와 heading의 주소를 유지할 수 있다. `backend.ai-docs-toolkit`의 build가 [forward](#용어)를 만들므로, 어떤 정적 host와 오프라인 사본에서도 동작한다.
- `src/addresses.json`은 유지할 주소의 목록이다: 모든 page와, 모든 언어의 heading id와 `<a id>`가 들어 있다. `docs-toolkit check:addresses --write`가 이 파일을 쓴다.
- build는 목록의 [section](#용어)이 지금 어디에 있는지를 `<a id>`나 제목으로 찾는다. 둘 중 하나를 그대로 두고 옮긴 section은 선언할 것이 없다.
- `src/moved.yaml`에는 나머지를 적는다. page나 section마다 한 줄이고, 한 줄이 모든 언어에 적용된다.
- 목록의 주소가 아무 데로도 이어지지 않으면 `docs-toolkit check:addresses`가 실패한다. `docs-checks` workflow가 매뉴얼을 바꾸는 모든 PR에서 이 검사를 실행한다.
- 범위 밖: 목록이 없어 그대로 남는 archive된 version, 그리고 PDF.

## Context

- **Links from outside**: 검색 결과, 대화 메시지, WebUI의 도움말 버튼이 매뉴얼의 page와 heading으로 link한다.
- **Heading ids**: heading id는 page 이름과 독자 언어의 제목으로 만들어진다. 예를 들면 `admin_menu-manage-users`다. 다른 page로 옮긴 section은 제목이 그대로여도 모든 언어에서 새 id를 받는다.
- **Hosting**: site는 정적 파일이 든 폴더다. host의 redirect 규칙은 주소의 `#` 부분을 보지 못하고, 오프라인 사본에는 그런 규칙이 없다(ADR 0071).
- **Deployment**: 공개 site는 `--no-strict`로 build하므로, build가 알리기만 하는 문제는 그대로 공개된다.

## 설계도

```mermaid
flowchart LR
  list["src/addresses.json<br/>유지할 주소"]
  moved["src/moved.yaml<br/>예외마다 한 줄"]
  pages["오늘의 page,<br/>언어별로 render"]
  find["moved-addresses.ts<br/>목록의 section을 찾는다"]
  stub["옛 page 주소<br/>forward하는 작은 page"]
  script["남아 있는 page<br/>옮긴 section용 script"]
  check["check:addresses<br/>docs-checks에서 실패"]

  list --> find
  moved --> find
  pages --> find
  find -- "page가 navigation에서 빠짐" --> stub
  find -- "section이 page를 떠남" --> script
  find -- "주소가 갈 곳이 없음" --> check
```

## Decision

### 1. 유지할 주소의 목록은 docs source의 파일이다

- **Content**: `src/addresses.json`은 page [slug](#용어)마다 section을 적는다. section에는 `<a id>`와 언어별 heading id가 들어 있고, heading id 앞의 page 이름은 뺀다. page 제목은 그 주소가 page 자체를 열기 때문에 목록에 없다. 일부 언어에만 있는 page는 그 언어를 적은 항목으로 시작한다.
- **Opt-in**: 이 파일이 없는 source 폴더는 전과 같은 파일로 build된다. archive된 version과 다른 site가 그렇다.
- **Updating**: `check:addresses --write`는 오늘의 주소를 더하고 아무것도 빼지 않는다. 옮겨진 section에는 지금 있는 page를 `page`로 적으므로, 두 번째로 옮겨도 따라간다.
- **When**: page를 재배치하기 전에 실행하고 작업 중에는 실행하지 않는다. 작업 중에 실행하면 공개된 적 없는 주소가 목록에 들어간다.

### 2. build는 옮긴 section을 id나 제목으로 찾는다

- **Order**: `moved.yaml`의 줄이 우선한다. 줄이 없으면 section을 자기 page에서 찾고, 그다음 모든 page에서 찾는다. `<a id>`를 먼저, heading을 나중에 본다.
- **One match only**: 여러 page에서 찾은 section은 줄을 적어 풀 문제이며, build가 추측하지 않는다. 두 page가 같은 제목의 section을 잃고 한 page가 얻은 경우도 그렇다.
- **Old sections do not count**: 목록이 이미 다른 page에 가지고 있는 heading은 별개의 section이다. 그래서 한 page의 "Overview"가 다른 page에서 지워진 "Overview"의 방문자를 받지 않는다.

### 3. `src/moved.yaml`에는 예외를 적는다

```yaml
# The page left the navigation. A target may be a section.
admin_menu.md: admin_users.md
# The title and the <a id> both changed, or the section was removed.
admin_menu.md#manage-users: admin_users.md#user-accounts
```

- **Left side**: page 파일 이름, 또는 거기에 목록에 있는 그 section의 id를 붙인 것이다. 어느 언어의 id든 된다.
- **Right side**: navigation에 있는 page이며, section으로 보낼 때는 `<a id>`를 붙인다. `<a id>`는 모든 언어에서 같으므로 한 줄이 모두에 쓰인다.
- **Errors**: 필요 없는 줄, 오타가 있는 줄, 없는 곳을 가리키는 줄은 문제로 알린다.

### 4. 옛 주소는 forward하는 page일 뿐이다

- **A page that left the navigation**: 그 주소에는 `noindex`가 있는 작은 page가 놓인다. script가 브라우저 주소의 anchor에 맞는 새 주소를 열고, 모르는 anchor면 page의 대상을 연다. script가 없으면 page의 대상을 연다. `<slug>.md`에는 새 page로 가는 link가 있다.
- **A page that stays**: 그 page를 떠난 anchor만 담은 script를 가진다.
- **Relative targets**: forward는 같은 version과 언어 안에 머문다.
- **Invisible**: 메뉴, 검색 index, sitemap, `llms.txt`, PDF는 navigation을 읽으며, navigation에는 이 page들이 없다. version switcher는 이 page를 열 수 있다. forward되기 때문이다.

### 5. 갈 곳이 없는 주소는 검사를 실패시킨다

- **Check**: `check:addresses`는 site를 build하지 않고 Markdown만 render하며, 더할 줄을 출력한다. `build:web`도 같은 문제를 알리고 strict mode에서 실패한다.
- **Help buttons**: `scripts/check-help-anchors.mjs`는 `react/src/helper/helpAnchors.json`의 대상이 `src/addresses.json`에 있으면 받아들인다. 그 주소가 옛 주소이면 경고를 출력한다. WebUI Assistant는 forward가 없는 search index에서 page를 찾기 때문이다. Page를 옮기는 PR에서 그 항목도 고친다.

## 대안과 기각 사유

- **Redirect rules of the host**: code가 필요 없다. heading을 보지 못하고, build 밖에 있고, 오프라인 사본에는 없어서 기각한다.
- **A full table from old to new address**: 찾는 과정이 필요 없다. 매뉴얼의 주소가 네 언어에 약 2,400개이고 한 줄씩 손으로 써야 해서 기각한다.
- **A list of old addresses in each page's front matter**: forward가 글 옆에 놓인다. 같은 목록을 네 파일에 되풀이해야 하고, 지워진 section은 적을 page가 없어서 기각한다.
- **A single 404 page that searches for the address**: 파일 하나가 모든 주소를 맡는다. 답이 추측이고 검색 엔진에는 오류 상태로 보여서 기각한다.

## Consequences

- page를 나누고 합치고 이름을 바꿔도 끊긴 link가 생기지 않는다. 그 일을 하는 사람은 `check:addresses`를 실행하고, 출력된 줄을 붙여 넣는다.
- `<a id>`를 함께 옮긴 section은 나중에 제목이 바뀌어도 주소를 유지한다.
- `src/addresses.json`은 약 70 KB이고, 생성되는 파일이며, 손으로 고치지 않는다.
- archive된 version의 page는 최신 version의 같은 page를 canonical 주소로 적는다. page가 옮겨진 뒤에는 그 주소가 forward하는 page다.
- 목록을 쓴 뒤에 공개된 주소는 `--write`를 다시 실행할 때까지 보호되지 않는다.

## 출처

- #12497
- 2026-12-28 결정.

관련: [0023 — Multi-version docs site from source archive branches](0023-multi-version-docs-site-from-source-archive-branches.ko.md), [0071 — Opt-in site settings in the docs toolkit](0071-opt-in-site-settings-in-the-docs-toolkit.ko.md)

## 용어

| 용어    | 뜻                                                                                |
| ------- | --------------------------------------------------------------------------------- |
| forward | 옛 주소에 놓여 브라우저에서 새 주소를 여는 page나 script다.                       |
| section | page 제목 아래의 heading과 그 앞의 `<a id>`를 함께 이르는 말이다.                 |
| slug    | 한 언어 안에서 page를 가리키는 이름이며 주소가 이것으로 만들어진다: `admin_menu`. |
