# 0070 — Docs site versions from release tags

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `https://webui.docs.backend.ai`는 사람이 `main`의 `versions:`를 고치는 봇 PR을 merge한 뒤에야 release를 보여 주었다. 그 PR들이 열린 채로 남아서 site는 계속 옛 patch를 표시했다.
- 이제 Amplify build가 version 목록, latest version, 각 `pdfTag`를 직접 정한다. build는 `origin`의 release tag와 `docs-archive/<minor>` branch를 읽고, 실제로 있는 PDF에만 링크한다.
- latest version은 PDF가 하나라도 있고 archive branch가 있는, 게시된 [안정 release](#용어) 가운데 가장 높은 것이다. 높낮이는 숫자로 비교한다. 사람이 확인하는 단계는 없다.
- `.github/workflows/docs-site-sync.yml`이 게시된 site와 저장소를 비교해, 다르면 build를 요청하고, site가 따라오지 않으면 실패한다.
- [minor](0023-multi-version-docs-site-from-source-archive-branches.ko.md#용어)와 그 archive branch `docs-archive/<minor>`는 ADR 0023이 정의한 그대로다. 이 결정은 그 ADR의 **Release automation** 항목, **Missing archive** 항목, merge 단계를 대신한다. ADR 0023의 Amplify app, archive branch, redirect는 그대로다.

## Context

- **Bot PR**: `docs-version-pdftag-pr.yml`은 안정 release마다 `main`을 향한 PR을 열었다. 2026-12-24에 그런 PR 세 개가 열려 있었고, v26.10.5, v26.9.10, v26.8.2가 release된 상태에서 site는 v26.10.0, v26.9.0, v26.8.1을 표시했다.
- **Missing PDFs**: `package.yml`은 release가 게시되고 몇 분 뒤에 PDF를 붙이고, 실패한 실행은 PDF를 붙이지 않는다. 26.7 page는 존재하지 않는 v26.7.3의 PDF에 링크했다.
- **Unreported failures**: `docs-archive-orphan-branch.yml`은 webhook 호출이 실패하면 경고만 남기고, Amplify build가 실패한 사실은 저장소의 어느 것도 알지 못한다. build 하나가 모든 version을 렌더하므로, 실패한 build는 모든 version의 갱신을 멈춘다.
- **Workflow copies**: push나 release event는 그 일이 일어난 branch나 tag의 workflow 파일을 실행한다. 그런 workflow에 둔 규칙은 모든 release branch에 복사해야 한다.

## 설계도

```mermaid
flowchart LR
  subgraph origin["origin (GitHub)"]
    tags["안정 tag vX.Y.Z"]
    arch["docs-archive/MINOR branch"]
    main["main<br/>versions: + toolkit + next 문서"]
    pdf["release PDF"]
  end
  subgraph amp["Amplify build (amplify.yml)"]
    resolve["site-versions.mjs resolve"]
    render["docs-toolkit build:web"]
    record["site-versions.mjs record"]
  end
  site["webui.docs.backend.ai<br/>page + site-versions.json"]
  sync["docs-site-sync.yml<br/>site-versions.mjs check"]
  pkg["release의 package.yml"]

  tags -- "git ls-remote" --> resolve
  arch -- "git ls-remote" --> resolve
  main -- "commit된 versions:" --> resolve
  pdf -- "언어별 HEAD 요청" --> resolve
  resolve -- "다시 쓴 versions:" --> render
  render -- "dist/web" --> record
  record -- "배포된 파일" --> site
  pkg -- "workflow_run completed" --> sync
  origin -- "기대하는 version" --> sync
  site -- "site-versions.json" --> sync
  sync -- "다를 때 webhook POST 한 번" --> amp
```

## Decision

### 1. build가 `versions:`를 정한다

`amplify.yml`은 archive를 fetch하기 전에 `packages/backend.ai-webui-docs`에서 `node scripts/site-versions.mjs resolve`를 실행한다. 이 명령은 그 checkout의 `docs-toolkit.config.yaml`에 있는 `versions:`를 다시 쓰고, 아무것도 commit하지 않는다.

| 값             | 규칙                                                                                                                                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 안정 tag       | `^v(\d+\.\d+)\.(\d+)$`에 맞는 tag다. `-alpha`, `-beta`, `-rc`, `+` suffix가 붙은 tag는 무시한다. minor와 patch는 숫자로 비교하므로 26.9는 26.10보다 낮다.                                                                      |
| 안정 release   | GitHub Release에 적어도 한 언어의 PDF가 있는 안정 tag다. `package.yml`은 release가 게시된 뒤에만 PDF를 붙이므로, 게시된 release가 없는 tag는 세지 않는다. GitHub Release의 prerelease 표시는 읽지 않으며, tag의 모양이 정한다. |
| 추가되는 minor | 나열된 모든 minor보다 새것이고 안정 release와 archive branch가 둘 다 있는 minor다. 명령은 이것을 `next` 아래에 최신 순으로 넣는다.                                                                                             |
| `latest`       | 목록에서 안정 release와 archive branch가 둘 다 있는 가장 높은 minor다. `main`에 commit된 `latest: true`는 결과를 바꾸지 않으며, `next`는 latest가 되지 않는다.                                                                 |
| `pdfTag`       | 그 minor의 안정 tag 가운데 그 tag의 `book.config.yaml`에 적힌 모든 언어로 PDF가 있는 가장 새 tag다. 그런 tag가 없는 minor는 `pdfTag`를 받지 않고 PDF card를 렌더하지 않는다.                                                   |

### 2. commit된 목록은 release 정보를 담지 않는다

- **Purpose**: `main`의 `versions:` 목록은 site가 유지할 옛 minor를 적는다. 이 목록에는 `pdfTag`가 없고, release 때문에 고칠 일도 없다. `latest: true` 하나는 `loadVersions`가 요구하므로 남기며, `bai-agent`는 checkout의 version을 읽지 못할 때 이 값을 대신 쓴다.
- **Retiring a minor**: 더 새 minor가 나열되어 있는 한, entry를 지우면 그 minor는 site에서 사라진다. 가장 새 entry를 지우면 build가 다시 더한다.
- **Missing archive**: `origin`에 archive branch가 없는 나열된 minor는 build가 목록에서 뺀다.
- **Older minors**: build는 나열된 가장 새 minor보다 오래된 minor를 더하지 않는다. 그런 entry는 사람이 손으로 더한다.

### 3. 읽을 수 없는 답은 build를 실패시킨다

- **PDF check**: HTTP 404만 PDF가 없다는 뜻이다. 명령은 세 번까지 묻고, 그 밖의 답은 build를 끝낸다. 그래서 장애가 minor를 옛 patch로 되돌리지 않는다.
- **Git access**: `git ls-remote`가 비어 있거나 실패해도, archive branch를 fetch하지 못해도 build가 끝난다. Amplify는 마지막으로 성공한 배포를 계속 제공한다(ADR 0023).

### 4. workflow 하나가 site와 저장소를 비교한다

- **Build record**: build가 끝나면 `site-versions.mjs record`가 `dist/web/site-versions.json`을 쓴다. 이 파일은 모든 version의 label, `latest`, `pdfTag`, archive commit과, `main`의 docs package와 toolkit의 git tree id를 담는다.
- **Runs**: `docs-site-sync.yml`은 release의 `package.yml`이 끝났을 때, 6시간마다, 그리고 손으로 실행된다. 자동 event 두 가지는 모두 `main`의 파일을 쓰므로 release branch에 복사본이 필요 없다.
- **CDN**: CDN은 이 기록을 1년까지 보관할 수 있고 query string을 무시하지만, Amplify 배포마다 비워진다. 그래서 workflow는 마지막 배포의 기록을 읽는다.
- **Action**: 기록이 저장소가 만들 결과와 다르면 workflow는 Amplify webhook에 POST를 한 번 보내고 30분까지 기다린다. 그래도 site가 다르면 실패한다. 읽기에 실패하면 다시 읽는다. 기다리는 동안 저장소가 가졌던 상태 가운데 하나와 site가 같으면 통과한다. 나중의 push는 자기 build를 시작하기 때문이다. `concurrency` group이 한 번에 하나의 실행만 허용한다.
- **Access**: workflow는 `contents: read` 권한을 갖고, 이미 있는 secret `AMPLIFY_DOCS_WEBHOOK_URL`을 쓴다.

### 5. 봇 PR workflow를 없앤다

- **On `main`**: `docs-version-pdftag-pr.yml`을 지운다.
- **On release branches**: 그쪽 복사본은 `main`을 check out해 `scripts/set-version-pdftag.mjs`를 실행한다. 이 파일은 `main`에 남아 아무 일도 하지 않는다. 그래서 복사본들은 변경을 찾지 못하고 PR을 열지 않는다.

## 대안과 기각 사유

- **Auto-merge of the bot PR**: version 이력이 git에 남는다. `GITHUB_TOKEN`으로 연 PR은 check를 시작하지 않아서, 우회 권한 없이는 필수 check `ci-gate`가 통과하지 못하므로 기각한다.
- **Direct push to `main` by the workflow**: PR이 필요 없다. 이것도 branch protection을 우회해야 하므로 기각한다.
- **Release tag stored in the archive branch**: `docs-archive-orphan-branch.yml`이 `src/` 옆에 tag를 적는 방식이다. build에서 tag를 조회할 필요가 없다. release branch마다 그 workflow의 자기 복사본을 실행하고, archive가 PDF보다 먼저 쓰이므로 기각한다.
- **GitHub REST API in the build**: API는 release와 asset을 바로 알려 준다. 인증 없는 호출은 주소마다 횟수가 제한되고, token은 Amplify에 새 secret을 만드므로 기각한다.

## Consequences

- **Release steps**: 안정 release는 merge 없이 공개된 site를 바꾼다. 새 patch의 PDF는 desktop build를 포함한 `package.yml` 실행 전체가 끝나고 다음 build가 돈 뒤에 나타난다.
- **PDFs as the signal**: release는 게시되고 몇 분 뒤 첫 PDF가 붙은 때부터 센다. 새 minor의 PDF를 하나도 만들지 못하면 그 minor는 추가되지 않고 이전 latest version이 남는다. 그때 `package.yml` 실행은 실패로 표시된다.
- **Version shown**: `pdfTag`는 page가 표시하는 patch version이기도 하다. PDF가 없는 patch는 문서가 올라와 있어도 표시되지 않는다. v26.7.1부터 v26.7.3까지 PDF가 없어서 26.7은 v26.7.0을 표시한다. `package.yml`은 언어 하나가 빠져도 통과할 수 있고, 그때 site가 이전 patch에 머무는 것을 알리는 workflow는 없다.
- **Delay**: 잃어버린 webhook 호출이나 실패한 build는 6시간 안에 다시 시도된다.
- **Local builds**: `resolve`를 건너뛴 build는 commit된 목록을 PDF card 없이 렌더한다.

## 출처

- GitHub: #12323.
- 2026-12-24에 결정했다. release가 가장 높은 안정 release일 때만 확인 없이 latest version이 된다는 것은 maintainer가 결정했다.
- Runbook: `packages/backend.ai-webui-docs/RELEASE-RUNBOOK.md`.
- 관련: [ADR 0023](0023-multi-version-docs-site-from-source-archive-branches.ko.md) (site, archive branch, redirect), [ADR 0029](0029-user-manual-images-in-git-lfs.ko.md) (archive의 이미지).

## 용어

| 용어         | 뜻                                                                                    |
| ------------ | ------------------------------------------------------------------------------------- |
| 안정 release | 안정 release는 tag가 suffix 없는 `vMAJOR.MINOR.PATCH` 형식인 게시된 GitHub Release다. |
