# 0070 — Docs site versions from release tags

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `https://webui.docs.backend.ai`는 사람이 `main`의 `versions:`를 고치는 봇 PR을 merge한 뒤에야 release를 보여 주었다. 그 PR들이 열린 채로 남아서 site는 계속 옛 patch를 표시했다.
- 이제 Amplify build가 version 목록, latest version, 각 `pdfTag`를 직접 정한다. build는 `origin`의 release tag와 `docs-archive/<minor>` branch를 읽고, web bundle과 PDF를 내려받을 수 있는 release만 센다.
- latest version은 archive branch가 있는, 게시된 [안정 release](#용어) 가운데 가장 높은 것이다. 높낮이는 숫자로 비교한다. 사람이 확인하는 단계는 없다.
- `.github/workflows/docs-site-sync.yml`이 게시된 site와 저장소를 비교해, 다를 때 build를 요청하고, site가 따라오지 않으면 실패한다. Amplify는 push만으로는 build하지 않으므로, site를 바꾸지 않는 merge는 아무것도 배포하지 않는다.
- [minor](0023-multi-version-docs-site-from-source-archive-branches.ko.md#용어)와 그 archive branch `docs-archive/<minor>`는 ADR 0023이 정의한 그대로다. 이 결정은 그 ADR의 **Release automation** 항목, **Missing archive** 항목, merge 단계를 대신한다. ADR 0023의 Amplify app, archive branch, redirect는 그대로다.

## Context

- **Bot PR**: `docs-version-pdftag-pr.yml`은 안정 release마다 `main`을 향한 PR을 열었다. 2026-12-24에 그런 PR 세 개가 열려 있었고, v26.10.5, v26.9.10, v26.8.2가 release된 상태에서 site는 v26.10.0, v26.9.0, v26.8.1을 표시했다.
- **Tag before release**: 안정 tag는 GitHub Release가 게시되기 전에 push될 수 있다. `package.yml`은 게시될 때 실행되고, 그 뒤 web bundle `backend.ai-webui-bundle-<version>.zip`을 붙인다.
- **PDFs after the web bundle**: PDF는 같은 실행의 다른 job이 붙인다. 2026년 12월의 release 여덟 개에서 web bundle은 게시 2~~3분 뒤에, PDF는 3~~6분 뒤에 붙었고, desktop build 때문에 실행 전체는 10~95분이 걸렸다.
- **Unreported failures**: `docs-archive-orphan-branch.yml`은 webhook 호출이 실패하면 경고만 남기고, Amplify build가 실패한 사실은 저장소의 어느 것도 알지 못한다. build 하나가 모든 version을 렌더하므로, 실패한 build는 모든 version의 갱신을 멈춘다.
- **Needless deployments**: Amplify는 `main`에 push할 때마다 build했다. 2026년 12월에 7분짜리 배포가 약 300번 돌았고, 새로 게시할 것이 있던 배포는 약 110번이었다. Amplify는 자동 build를 끌 수는 있지만 일부 path로 제한하지는 못한다.
- **Workflow copies**: push나 release event는 그 일이 일어난 branch나 tag의 workflow 파일을 실행한다. 그런 workflow에 둔 규칙은 모든 release branch에 복사해야 한다.

## 설계도

```mermaid
flowchart LR
  subgraph origin["origin (GitHub)"]
    tags["안정 tag vX.Y.Z"]
    arch["docs-archive/MINOR branch"]
    main["main<br/>versions: + toolkit + next 문서"]
    bundle["release web bundle과 PDF"]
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
  bundle -- "tag별 HEAD 요청" --> resolve
  bundle -- "PDF가 붙을 때까지 HEAD 요청" --> sync
  resolve -- "다시 쓴 versions:" --> render
  render -- "dist/web" --> record
  record -- "배포된 파일" --> site
  pkg -- "workflow_run requested, completed" --> sync
  main -- "site의 재료가 되는 파일을 바꾼 push" --> sync
  origin -- "기대하는 version" --> sync
  site -- "site-versions.json" --> sync
  sync -- "다를 때 webhook POST 한 번" --> amp
```

## Decision

### 1. build가 `versions:`를 정한다

`amplify.yml`은 archive를 fetch하기 전에 `packages/backend.ai-webui-docs`에서 `node scripts/site-versions.mjs resolve`를 실행한다. 이 명령은 그 checkout의 `docs-toolkit.config.yaml`에 있는 `versions:`를 다시 쓰고, 아무것도 commit하지 않는다.

| 값             | 규칙                                                                                                                                                                                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 안정 tag       | `^v(\d+\.\d+)\.(\d+)$`에 맞는 tag다. `-alpha`, `-beta`, `-rc`, `+` suffix가 붙은 tag는 무시한다. minor와 patch는 숫자로 비교하므로 26.9는 26.10보다 낮다.                                                                                                                                      |
| 안정 release   | GitHub Release에 web bundle과 PDF가 있는 안정 tag다. PDF는 언어마다 전체 파일 하나이고, 26.9부터는 작은 파일도 하나씩 있다. web bundle이 붙고 30분이 지나면 PDF가 없어도 센다. 게시된 release가 없는 tag에는 파일이 없다. GitHub Release의 prerelease 표시는 읽지 않으며, tag의 모양이 정한다. |
| 추가되는 minor | 나열된 모든 minor보다 새것이고 안정 release와 archive branch가 둘 다 있는 minor다. 명령은 이것을 `next` 아래에 최신 순으로 넣는다.                                                                                                                                                             |
| `latest`       | 목록에서 안정 release와 archive branch가 둘 다 있는 가장 높은 minor다. `main`에 commit된 `latest: true`는 결과를 바꾸지 않으며, `next`는 latest가 되지 않는다.                                                                                                                                 |
| `pdfTag`       | 그 minor의 가장 새 안정 release다. page는 이것을 patch version으로 표시하고, 그 release page와 PDF에 링크한다. 안정 release가 없는 minor는 `pdfTag`를 받지 않는다.                                                                                                                             |

### 2. commit된 목록은 release 정보를 담지 않는다

- **Purpose**: `main`의 `versions:` 목록은 site가 유지할 옛 minor를 적는다. 이 목록에는 `pdfTag`가 없고, release 때문에 고칠 일도 없다. `latest: true` 하나는 `loadVersions`가 요구하므로 남기며, `bai-agent`는 checkout의 version을 읽지 못할 때 이 값을 대신 쓴다.
- **Retiring a minor**: 더 새 minor가 나열되어 있는 한, entry를 지우면 그 minor는 site에서 사라진다. 가장 새 entry를 지우면 build가 다시 더한다.
- **Missing archive**: `origin`에 archive branch가 없는 나열된 minor는 build가 목록에서 뺀다.
- **Older minors**: build는 나열된 가장 새 minor보다 오래된 minor를 더하지 않는다. 그런 entry는 사람이 손으로 더한다.

### 3. 읽을 수 없는 답은 build를 실패시킨다

- **Release check**: HTTP 404만 web bundle이나 PDF가 없다는 뜻이다. 명령은 세 번까지 묻고, 그 밖의 답은 build를 끝낸다. 그래서 장애가 minor를 옛 patch로 되돌리지 않는다.
- **Git access**: `git ls-remote`가 비어 있거나 실패해도, archive branch를 fetch하지 못해도 build가 끝난다. Amplify는 마지막으로 성공한 배포를 계속 제공한다(ADR 0023).

### 4. workflow 하나가 site와 저장소를 비교한다

- **Build record**: build가 끝나면 `site-versions.mjs record`가 `dist/web/site-versions.json`을 쓴다. 이 파일은 `resolve`가 release를 읽은 시각, 모든 version의 label, `latest`, `pdfTag`, archive commit, 링크한 PDF와, `main`에서 site의 재료가 되는 모든 것의 id를 담는다. PDF는 만들어진 page에서 읽으므로, build가 읽지 못한 PDF는 없는 것으로 기록된다.
- **Site inputs**: `site-versions.mjs`의 `SITE_INPUTS`가 통째로 비교하는 path를 나열한다. docs package, toolkit, `manifest/`의 logo 두 개, `amplify.yml`, `customHttp.yml`, `.github/scripts/lfs`, `.nvmrc`다. 두 파일은 일부만 비교한다. `next` page가 표시하는 루트 `package.json`의 `version`과, `pnpm-lock.yaml`에서 docs package와 toolkit이 설치하는 package와 그 사이의 의존 관계다. site의 재료가 되는 새 파일은 `SITE_INPUTS`와 workflow의 `paths`에 함께 더한다. test가 두 목록을 같게 유지한다.
- **Runs**: `docs-site-sync.yml`은 site의 재료를 건드린 `main` push, 안정 release의 `package.yml`이 시작할 때와 성공이든 실패든 끝났을 때, 6시간마다, 그리고 손으로 실행된다. `-`가 들어 있는 prerelease tag는 실행을 시작하지 않는다. 자동 event는 모두 `main`의 파일을 쓰므로 release branch에 복사본이 필요 없다.
- **Amplify's automatic build**: Amplify console에서 docs app의 `main` branch의 자동 build를 꺼 둔다. 켜져 있는 동안에는 모든 push가 여전히 배포되고, site를 바꾸는 push는 두 번 배포된다.
- **CDN**: CDN은 이 기록을 1년까지 보관할 수 있고 query string을 무시하지만, Amplify 배포마다 비워진다. 그래서 workflow는 마지막 배포의 기록을 읽는다.
- **Action**: 기록이 저장소가 만들 결과와 다르면 workflow는 Amplify webhook에 POST를 한 번 보낸다. 그런 다음 POST 뒤에 시작한 build를 30분까지 기다리고, 그런 build가 없거나 site가 여전히 다르면 실패한다. 읽기에 실패하면 다시 읽는다. 기다리는 동안 저장소가 가졌던 상태 가운데 하나와 site가 같으면 통과한다. push가 site의 재료를 바꾸었고, build 한 번보다 긴 10분이 지나도 그런 build가 올라오지 않았으면 실행은 오류 없이 끝난다. 그래야 그 push의 실행이 자기 build를 요청할 수 있다. `concurrency` group이 한 번에 하나의 실행만 허용하고, 기다리는 실행은 가장 새 것 하나만 남긴다. release마다 그 실행의 group이 따로 있어서, 바꾸는 것이 없는 push도 다른 release도 release에 필요한 build를 밀어내지 못한다.
- **Build after a release**: `package.yml`과 함께 시작한 실행은 그 release가 안정 release로 셀 수 있게 될 때까지 최대 40분을 기다린 뒤에야 비교한다. `package.yml`이 끝날 때의 실행도 똑같이 하되 그때까지 없는 web bundle은 기다리지 않으며, 첫 실행이 일을 마쳤으면 다른 점을 찾지 못한다. `docs-archive-orphan-branch.yml`은 release 때 build를 요청하지 않는다.
- **Access**: workflow는 `contents: read` 권한을 갖고, 이미 있는 secret `AMPLIFY_DOCS_WEBHOOK_URL`을 쓴다.

### 5. 봇 PR workflow를 없앤다

- **On `main`**: `docs-version-pdftag-pr.yml`을 지운다.
- **On release branches**: 그쪽 복사본은 `main`을 check out해 `scripts/set-version-pdftag.mjs`를 실행한다. 이 파일은 `main`에 남아 아무 일도 하지 않는다. 그래서 복사본들은 변경을 찾지 못하고 PR을 열지 않는다.

## 대안과 기각 사유

- **Auto-merge of the bot PR**: version 이력이 git에 남는다. `GITHUB_TOKEN`으로 연 PR은 check를 시작하지 않아서, 우회 권한 없이는 필수 check `ci-gate`가 통과하지 못하므로 기각한다.
- **Direct push to `main` by the workflow**: PR이 필요 없다. 이것도 branch protection을 우회해야 하므로 기각한다.
- **Release tag stored in the archive branch**: `docs-archive-orphan-branch.yml`이 `src/` 옆에 tag를 적는 방식이다. build에서 tag를 조회할 필요가 없다. release branch마다 그 workflow의 자기 복사본을 실행하고, archive가 release 게시보다 먼저 쓰이므로 기각한다.
- **PDFs of the previous patch under the new version**: page가 새 patch를 바로 표시하면서 이전 PDF에 링크하는 방식이다. page의 version과 PDF가 맞지 않으므로 기각한다.
- **Waiting for the PDFs inside the Amplify build**: 옛 release branch에서도 build 한 번으로 끝난다. 기다리는 동안 site의 다른 build가 모두 막히고, 게시되었지만 파일이 없는 release와 아직 release되지 않은 tag를 build가 구별할 수 없으므로 기각한다.
- **GitHub REST API in the build**: API는 release와 asset을 바로 알려 준다. 인증 없는 호출은 주소마다 횟수가 제한되고, token은 Amplify에 새 secret을 만드므로 기각한다.

## Consequences

- **Release steps**: 안정 release는 merge 없이 공개된 site를 바꾼다. 새 patch version과 그 PDF는 PDF가 붙고 build가 한 번 돈 뒤에 함께 나타난다. desktop build는 이것을 늦추지 않는다.
- **Failed web bundle**: bundle을 올리지 못하면 이전 patch와 이전 latest version이 남고, `package.yml` 실행은 실패로 표시된다.
- **Failed PDFs**: 새 version은 없는 PDF를 뺀 채 게시 약 40분 뒤에 나타난다. web bundle까지 약 3분, 기다림 30분, build 한 번을 더한 시간이다. 그 실행마저 실패하면 `package.yml`이 끝날 때의 실행이나 6시간 안에 오는 다음 예약 실행이 build를 요청한다. 나중에 붙은 PDF도 다른 점으로 잡히므로 같은 실행들이 더한다.
- **Archive content**: PDF가 붙을 때까지 그 minor의 page는 이전 patch를 표시하지만, 본문은 이미 갱신된 archive branch에서 온다.
- **Release branches cut before this rule**: 26.7부터 26.10까지 있는 `docs-archive-orphan-branch.yml` 복사본은 여전히 게시 1분 뒤에 build를 요청한다. 그 build는 이전 version과 그 PDF를 보여 준다.
- **Delay**: 잃어버린 webhook 호출이나 실패한 build는 6시간 안에, 또는 site를 바꾸는 다음 push에서 다시 시도된다.
- **Commit on `next`**: `next` page는 마지막 배포의 commit을 표시하며, 이는 `main`의 최신 commit보다 오래된 것일 수 있다.
- **Local builds**: `resolve`를 건너뛴 build는 commit된 목록을 렌더하고, page는 patch version 대신 minor를 표시한다.

## 출처

- GitHub: #12323, #12494 (site가 바뀔 때만 배포), #12733 (release는 PDF를 기다린다).
- 2026-12-24에 결정했다. release가 가장 높은 안정 release일 때만 확인 없이 latest version이 된다는 것은 maintainer가 결정했다.
- Runbook: `packages/backend.ai-webui-docs/RELEASE-RUNBOOK.md`.
- 관련: [ADR 0023](0023-multi-version-docs-site-from-source-archive-branches.ko.md) (site, archive branch, redirect), [ADR 0029](0029-user-manual-images-in-git-lfs.ko.md) (archive의 이미지).

## 용어

| 용어         | 뜻                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| 안정 release | 안정 release는 tag가 suffix 없는 `vMAJOR.MINOR.PATCH` 형식이고 Decision 1절이 정한 파일이 붙은, 게시된 GitHub Release다. |
